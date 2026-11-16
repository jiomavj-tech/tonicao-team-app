/* v0.66 — Leitura de QR que funciona no iPhone.
   O app lia QR com BarcodeDetector, que é do Chrome/Android. No Safari do
   iPhone essa API vem desativada de fábrica em todas as versões, então metade
   dos alunos só conseguia digitar o código de 6 dígitos.
   Aqui entra jsQR como reserva: onde existe o leitor nativo nada muda, porque
   ele é mais rápido e gasta menos bateria; onde não existe, o quadro do vídeo
   é desenhado num canvas e decodificado por conta própria.
   Os dois lugares do app que leem QR (check-in da aula e convite de vínculo)
   passam por aqui, em vez de cada um ter a sua cópia da lógica. */
(()=>{
  "use strict";

  const LADO_MAX=640;   // iPhone manda quadro de 1920px; ler isso trava a tela
  let nativo=null,tentouNativo=false,canvas=null,ctx=null;

  function temNativo(){return typeof window.BarcodeDetector!=="undefined"}
  function temReserva(){return typeof window.jsQR==="function"}

  function pegaNativo(){
    /* Instanciado uma vez só: criar um detector por quadro é caro. */
    if(tentouNativo)return nativo;
    tentouNativo=true;
    try{nativo=new window.BarcodeDetector({formats:["qr_code"]})}catch(e){nativo=null}
    return nativo;
  }

  function pegaCanvas(){
    if(canvas)return canvas;
    canvas=document.createElement("canvas");            // nunca entra no DOM
    ctx=canvas.getContext("2d",{willReadFrequently:true});
    return canvas;
  }

  function medidas(video){
    const w=video.videoWidth||0,h=video.videoHeight||0;
    if(!w||!h)return null;
    const maior=Math.max(w,h);
    const f=maior>LADO_MAX?LADO_MAX/maior:1;
    return {w:Math.max(1,Math.round(w*f)),h:Math.max(1,Math.round(h*f))};
  }

  async function lerNativo(video){
    const d=pegaNativo();if(!d)return "";
    const codes=await d.detect(video);
    return String(codes&&codes[0]&&codes[0].rawValue||"").trim();
  }

  function lerReserva(video){
    const m=medidas(video);if(!m)return "";
    const c=pegaCanvas();
    if(c.width!==m.w||c.height!==m.h){c.width=m.w;c.height=m.h}
    ctx.drawImage(video,0,0,m.w,m.h);
    const img=ctx.getImageData(0,0,m.w,m.h);
    const r=window.jsQR(img.data,m.w,m.h,{inversionAttempts:"dontInvert"});
    return String(r&&r.data||"").trim();
  }

  window.TonicaoQRReader={
    disponivel(){return temNativo()||temReserva()},
    usandoReserva(){return !temNativo()&&temReserva()},
    /* Recebe o <video> já tocando. Devolve o texto lido, ou "" se não leu.
       Erro nenhum vaza daqui: o laço de leitura precisa continuar girando. */
    async ler(video){
      if(!video)return "";
      try{if(temNativo())return await lerNativo(video)}catch(e){}
      try{if(temReserva())return lerReserva(video)}catch(e){}
      return "";
    }
  };
})();
