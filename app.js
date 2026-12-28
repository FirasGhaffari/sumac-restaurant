// ضع رقم المطعم بالصيغة الدولية دون + لتفعيل واتساب
const phone = '';
const categories = ['الكل','المشاوي','السلطات','الحلويات','المشروبات'];
// الصورة، التصنيف، الاسم، الوصف، السعر بالشيكل
const dishes = [
 [3,1,'مشاوي سُمّاق','تشكيلة من أسياخ اللحم والدجاج مع خضار مشوية وصلصات جانبية.',65],
 [14,1,'ستيك على الفحم','شرائح لحم بقري مشوية بتتبيلة الفلفل الأسود وملح البحر.',55],
 [6,2,'سلطة الحديقة','أفوكادو وحمص وخضار موسمية مع زيت الزيتون والليمون.',18],
 [12,1,'كفتة بالأعشاب','كرات لحم متبّلة بالبهارات والبقدونس مع أوراق خضراء.',32],
 [4,1,'ريب آي مشوي','قطعة لحم بقري سميكة مشوية على الجمر مع إكليل الجبل.',62],
 [5,2,'سلطة الكينوا','كينوا وطماطم كرزية وخضار طازجة مع صلصة الليمون.',22],
 [7,3,'براوني بالكراميل','براوني شوكولاتة دافئ مع آيس كريم الفانيلا وصوص الكراميل.',16],
 [8,4,'شاي الليمون المثلج','شاي أسود بارد مع شرائح الليمون الأخضر ومكعبات الثلج.',9]
];
const $ = q=>document.querySelector(q);
const price = n=>n+' ₪';
const image = d=>'images/'+d[0]+'.jpg';
let slide=0, timer;
function showSlide(delta){
 slide=(slide+delta+3)%3;
 const d=dishes[[0,1,4][slide]];
 $('#heroPhoto').src=image(d);
 $('#heroPhoto').alt=$('#caption').textContent=d[2];
}
$('#next').onclick=()=>showSlide(1);
$('#prev').onclick=()=>showSlide(-1);
$('#mobile').onclick=()=>$('#mobile').setAttribute('aria-expanded',$('nav').classList.toggle('open'));
document.addEventListener('click',e=>{
 if(!e.target.closest('#mobile')){
  $('nav').classList.remove('open');
  $('#mobile').setAttribute('aria-expanded','false');
 }
});
function highlight(){
 const atBottom=scrollY+innerHeight>=document.documentElement.scrollHeight-2;
 const current=atBottom||$('#story').getBoundingClientRect().top<150?2:$('#menu').getBoundingClientRect().top<150?1:0;
 document.querySelectorAll('nav a').forEach((a,i)=>a.classList.toggle('active',i===current));
}
addEventListener('scroll',highlight);
function filter(category){
 document.querySelectorAll('.tabs button').forEach((b,i)=>{
  b.classList.toggle('on',i===category);
  b.setAttribute('aria-pressed',i===category);
 });
 $('#grid').innerHTML=dishes.map((d,i)=>category&&d[1]!==category?'':`
 <article><div class="photo"><img src="${image(d)}" alt="${d[2]}">${i===0?'<span class="tag">الأكثر طلباً</span>':''}</div>
 <div class="info"><h3>${d[2]}</h3><p>${d[3]}</p><div class="line"><strong>${price(d[4])}</strong>
 <button class="add round" aria-label="أضف ${d[2]}" data-add="${i}">+</button></div></div></article>`).join('');
}
categories.forEach((name,i)=>{
 const button=document.createElement('button');
 button.textContent=name;
 button.onclick=()=>filter(i);
 $('.tabs').append(button);
});
filter(0);
const key='sumac.cart.1';
let saved=[];
try{saved=JSON.parse(localStorage.getItem(key))}catch{}
const cart=dishes.map((_,i)=>Number.isInteger(saved?.[i])&&saved[i]>0&&saved[i]<=99?saved[i]:0);
const sum=()=>cart.reduce((s,n,i)=>s+n*dishes[i][4],0);
function refresh(){
 try{localStorage.setItem(key,JSON.stringify(cart))}catch{}
 const count=cart.reduce((s,n)=>s+n,0);
 $('#count').textContent=count;
 $('#checkout').hidden=!count;
 $('#preview').hidden=true;
 $('#total').textContent=price(sum());
 $('#items').innerHTML=count?cart.map((n,i)=>!n?'':`
 <div class="line item"><img src="${image(dishes[i])}" alt=""><div><strong>${dishes[i][2]}</strong><br>${price(n*dishes[i][4])}</div>
 <div class="line"><button class="round" data-id="${i}" data-step="1" aria-label="زيادة" ${n===99?'disabled':''}>+</button>${n}<button class="round" data-id="${i}" data-step="-1" aria-label="تقليل">${n===1?'×':'−'}</button></div></div>`).join(''):'<p style="padding:32px 0">سلّتك فارغة. اختر طبقك المفضّل من القائمة.</p><button class="btn" id="browse">تصفّح المنيو</button>';
}
refresh();
$('#grid').onclick=e=>{
 const i=e.target.dataset.add;
 if(i===undefined)return;
 const full=cart[i]>=99;
 if(!full)cart[i]++;
 refresh();
 $('#notice').textContent=full?'الحد الأقصى 99':'تمت إضافة '+dishes[i][2]+' ✓';
 $('#notice').hidden=false;
 clearTimeout(timer);
 timer=setTimeout(()=>$('#notice').hidden=true,1600);
};
const dialog=$('dialog');
$('#bag').onclick=()=>{refresh();dialog.showModal()};
$('#closeBag').onclick=()=>dialog.close();
$('#items').onclick=e=>{
 if(e.target.id==='browse'){dialog.close();location.hash='menu';return}
 const {id,step}=e.target.dataset;
 if(step){cart[id]+=Number(step);refresh()}
};
$('#hint').textContent=phone?'راجع الطلب وأرسله من واتساب لتأكيد الاستلام من المطعم.':'نسخة تجريبية • يمكنك معاينة الطلب ونسخه دون إرساله.';
if(phone)$('#order').textContent='متابعة عبر واتساب';
$('#notes').oninput=()=>$('#preview').hidden=true;
$('#order').onclick=()=>{
 const text=['مرحباً سُمّاق، طلبي للاستلام من المطعم',...cart.map((n,i)=>n?dishes[i][2]+' × '+n+' — '+price(n*dishes[i][4]):''),'المجموع '+price(sum()),$('#notes').value.trim()].filter(Boolean).join('\n');
 if(phone){window.open('https://wa.me/'+phone+'?text='+encodeURIComponent(text),'_blank','noopener');return}
 $('#message').value=text;
 $('#copy').textContent='نسخ الطلب';
 $('#preview').hidden=false;
 $('#copy').scrollIntoView({block:'nearest'});
};
$('#copy').onclick=async()=>{
 try{await navigator.clipboard.writeText($('#message').value);$('#copy').textContent='تم النسخ ✓'}
 catch{$('#message').select();$('#copy').textContent='انسخ النص المحدد يدوياً'}
};
