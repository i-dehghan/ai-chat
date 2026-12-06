const path=require('path');
const yauzl=require('yauzl');
const MAX_TEXT=100000;
const MAX_ENTRY=512*1024;
const extensions=new Set('txt md json js jsx ts tsx html css scss py cs java php sql xml yaml yml csv log sh ps1 bat ini toml go rs c cpp h hpp rb swift kt vue svelte ipynb config'.split(' '));
function allowed(name){const parts=name.toLowerCase().split(/[\\/]/);const base=parts.at(-1);return !parts.some(p=>['.git','node_modules','bin','obj','dist','build','.venv','venv','__pycache__'].includes(p)||p.startsWith('.env')||/secret|credential|private.?key|password/.test(p))&&(extensions.has(base.split('.').at(-1))||['dockerfile','makefile','.gitignore'].includes(base));}
function decode(buf){const t=new TextDecoder('utf-8',{fatal:true}).decode(buf);if(t.includes('\0'))throw Error('فایل متنی UTF-8 نیست.');return t;}
function zipText(buf,budget){return new Promise((resolve,reject)=>{
 yauzl.fromBuffer(buf,{lazyEntries:true,validateEntrySizes:true},(err,zip)=>{
 if(err)return reject(Error('ZIP نامعتبر است.'));
 let text='',count=0,skipped=0,scanned=0,done=false;
 const finish=()=>{if(done)return;done=true;zip.close();resolve({text,count,skipped});};
 const fail=()=>{if(done)return;done=true;zip.close();reject(Error('خواندن ZIP ممکن نیست.'));};
 zip.on('error',fail);zip.on('end',finish);
 zip.on('entry',entry=>{
 if(++scanned>2000){skipped++;return finish();}
 if(/\/$/.test(entry.fileName))return zip.readEntry();
 if(count>=100||text.length>=budget){skipped++;return finish();}
 if(!allowed(entry.fileName)||entry.uncompressedSize>MAX_ENTRY||(entry.generalPurposeBitFlag&1)){skipped++;return zip.readEntry();}
 zip.openReadStream(entry,(err,stream)=>{
 if(err)return fail();let chunks=[],size=0;
 stream.on('error',fail);stream.on('data',chunk=>{size+=chunk.length;if(size>MAX_ENTRY){stream.destroy();fail();}else chunks.push(chunk);});
 stream.on('end',()=>{if(done)return;try{const piece=`\n--- ${entry.fileName} ---\n${decode(Buffer.concat(chunks))}\n`;if(piece.length>budget-text.length){skipped++;}else{text+=piece;count++;}}catch{skipped++;}zip.readEntry();});
 });
 });zip.readEntry();
 });
});}
async function rarText(buf,budget){
 const {createExtractorFromData}=require('node-unrar-js');
 const archive=await createExtractorFromData({data:Uint8Array.from(buf).buffer});
 const list=archive.getFileList();
 if(list.arcHeader.flags.headerEncrypted||list.arcHeader.flags.solid||list.arcHeader.flags.volume)throw Error('RAR رمزدار، solid یا چندبخشی پشتیبانی نمی‌شود.');
 const names=new Set();let total=0,scanned=0,skipped=0;
 for(const h of list.fileHeaders){if(++scanned>2000)throw Error('تعداد فایل‌های RAR بیش از حد مجاز است.');if(h.flags.directory)continue;if(!allowed(h.name)||h.flags.encrypted||h.unpSize>MAX_ENTRY||names.size>=100||total+h.unpSize>8*1024*1024){skipped++;continue;}names.add(h.name);total+=h.unpSize;}
 if(!names.size)return {text:'',count:0,skipped};
 let text='',count=0;
 for(const f of archive.extract({files:h=>names.has(h.name)&&!h.flags.encrypted&&h.unpSize<=MAX_ENTRY}).files){try{const piece=`\n--- ${f.fileHeader.name} ---\n${decode(Buffer.from(f.extraction))}\n`;if(piece.length>budget-text.length){skipped++;continue;}text+=piece;count++;}catch{skipped++;}}
 return {text,count,skipped};
}
async function extract(file,budget=MAX_TEXT){const name=path.basename(file.originalname.replace(/\\/g,'/'));if(/\.(jpe?g|png)$/i.test(name)){const b=file.buffer;const png=b.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex'));const jpg=b[0]===255&&b[1]===216&&b[2]===255;if(!png&&!jpg)throw Error('تصویر نامعتبر است.');return {name,text:'',count:1,skipped:0,image:`data:image/${png?'png':'jpeg'};base64,${b.toString('base64')}`};}if(budget<=0)throw Error('حجم متن پیوست‌ها بیش از حد مجاز است.');if(/\.(zip|rar)$/i.test(name)){const r=await (name.toLowerCase().endsWith('.rar')?rarText:zipText)(file.buffer,budget);if(!r.count)throw Error('هیچ فایل متنی قابل خواندن در آرشیو یافت نشد.');return {name,...r};}if(!allowed(name))throw Error('نوع فایل پشتیبانی نمی‌شود یا ممکن است حاوی تنظیمات محرمانه باشد: '+name);if(file.size>MAX_ENTRY)throw Error('فایل متنی بیش از ۵۱۲ کیلوبایت است.');const text=decode(file.buffer);if(text.length>budget)throw Error('حجم متن پیوست‌ها بیش از حد مجاز است.');return {name,text,count:1,skipped:0};}
module.exports={extract,MAX_TEXT};
