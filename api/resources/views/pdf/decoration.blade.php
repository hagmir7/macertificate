@php
 $svgWidth=1122;
 $svgHeight=1122*$height/$width;
 $accent=htmlspecialchars($color,ENT_QUOTES,'UTF-8');
 $style=$spec['style'];
 $inset=['classic'=>32,'modern'=>40,'minimal'=>45,'botanical'=>35][$style]??32;
 $border=$style==='classic'?2:1;
 $parts=['<svg xmlns="http://www.w3.org/2000/svg" width="'.$svgWidth.'" height="'.$svgHeight.'" viewBox="0 0 '.$svgWidth.' '.$svgHeight.'">'];
 if($style==='modern'){
  $parts[]='<rect width="22" height="'.$svgHeight.'" fill="'.$accent.'"/>';
 }
 if($style==='minimal'){
  $parts[]='<path d="M45 47.5 H1077" fill="none" stroke="'.$accent.'" stroke-width="5"/>';
  $parts[]='<path d="M45 '.($svgHeight-45.5).' H1077" fill="none" stroke="'.$accent.'"/>';
 }else{
  $offset=$inset+$border/2;
  $parts[]='<rect x="'.$offset.'" y="'.$offset.'" width="'.($svgWidth-2*$offset).'" height="'.($svgHeight-2*$offset).'" fill="none" stroke="'.$accent.'" stroke-width="'.$border.'"/>';
  if($style==='classic'){
   $parts[]='<rect x="42.5" y="42.5" width="1037" height="'.($svgHeight-85).'" fill="none" stroke="'.$accent.'" opacity="0.55"/>';
  }
  $corner=$style==='classic'?73:130;
  foreach([false,true] as $bottom){
   $transform=$bottom?'translate('.$svgWidth.' '.$svgHeight.') rotate(180)':'';
   if($style==='botanical'){
    foreach([0,5] as $offset){
     $parts[]='<path transform="'.$transform.'" d="M'.(23+$offset).' 153 C'.(23+$offset).' 70 70 '.(23+$offset).' 153 '.(23+$offset).' C110 100 100 110 '.(23+$offset).' 153 Z" fill="none" stroke="'.$accent.'" stroke-width="2" opacity="0.4"/>';
    }
   }else{
    foreach($style==='classic'?[0.8,4.2]:[1] as $offset){
     $parts[]='<path transform="'.$transform.'" d="M'.(23+$offset).' '.(23+$corner).' V'.(23+$offset).' H'.(23+$corner).'" fill="none" stroke="'.$accent.'" stroke-width="'.($style==='classic'?1.6:2).'"/>';
    }
   }
  }
 }
 if($spec['type']==='free'){
  $star=static function(float $x,float $y,float $size,string $fill)use($accent):string{
   $r=$size/2;
   return '<path d="M'.$x.' '.($y-$r).' Q'.($x+2).' '.($y-2).' '.($x+$r).' '.$y.' Q'.($x+2).' '.($y+2).' '.$x.' '.($y+$r).' Q'.($x-2).' '.($y+2).' '.($x-$r).' '.$y.' Q'.($x-2).' '.($y-2).' '.$x.' '.($y-$r).' Z" fill="'.$fill.'" stroke="'.$accent.'" stroke-width="1.5"/>';
  };
  $parts[]=$star($svgWidth/2,90,34,'none');
  $parts[]='<path d="M'.($svgWidth*.16).' '.($svgHeight*.7).' H'.($svgWidth*.38).' M'.($svgWidth*.62).' '.($svgHeight*.7).' H'.($svgWidth*.84).'" fill="none" stroke="'.$accent.'" opacity="0.6"/>';
  if($style!=='minimal'){
   foreach([33.3,30.7] as $radius){
    $parts[]='<circle cx="561" cy="'.($svgHeight-86).'" r="'.$radius.'" fill="none" stroke="'.$accent.'" stroke-width="1.3"/>';
   }
  }
  $parts[]=$star(561,$svgHeight-86,21,$accent);
 }
 $parts[]='</svg>';
 $background='data:image/svg+xml;base64,'.base64_encode(implode('',$parts));
@endphp
<div style="position:absolute;left:0;top:0;width:{{ $width }}mm;height:{{ $height }}mm;font-size:0;line-height:0"><img src="{{ $background }}" style="width:{{ $width }}mm;height:{{ $height }}mm"/></div>
