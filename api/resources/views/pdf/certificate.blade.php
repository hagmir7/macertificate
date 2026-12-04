@php
 $color=$data['color']??$spec['theme']['primary'];$portrait=($data['orientation']??$spec['page']['orientation'])==='portrait';
 $width=$data['paper']==='Letter'?279.4:297;$height=$data['paper']==='Letter'?215.9:210;if($portrait){[$width,$height]=[$height,$width];}
 $font=$fontFamily;
 $fit=json_decode(file_get_contents(base_path('../shared/text-fit.json')),true);
@endphp
<html lang="{{ $data['locale'] }}" dir="{{ $data['locale']==='ar'?'rtl':'ltr' }}"><head><style>body{font-family:{{ $font }};color:{{ $spec['theme']['text'] }};background:{{ ($data['transparent']??false)?'transparent':'#fffefb' }}} .box{position:absolute;border:0.5mm solid {{ $color }};} .line{position:absolute;border-top:0.2mm solid {{ $color }};width:{{ $width*.22 }}mm;top:{{ $height*.70 }}mm;}</style></head><body>
@include('pdf.decoration')
@foreach($spec['fields'] as $field)
@php $text=$data['values'][$field['key']]??'';$rule=$fit[$field['key']]??null;$size=$rule?max($rule['minimum'],$field['size']*min(1,$rule['limit']/max(1,mb_strlen($text)))):$field['size']; @endphp
<div style="position:absolute;left:{{ $field['x']/297*$width }}mm;top:{{ $field['y']/210*$height }}mm;width:{{ $field['w']/297*$width }}mm;font-family:{{ $font }};font-size:{{ $size*3.1*$width/1122*72/25.4 }}pt;font-weight:{{ $field['weight']>=600?'bold':'normal' }};text-align:{{ $field['align'] }};line-height:{{ $field['key']==='message'?1.8:1.35 }};letter-spacing:{{ $field['key']==='subtitle'&&$data['locale']!=='ar'?5*$width/1122*72/25.4:0 }}pt;color:{{ $field['color']==='primary'?$color:$spec['theme']['text'] }};">{{ $text }}</div>
@endforeach
@foreach($data['images']??[] as $key=>$image)<div style="position:absolute;left:{{ $key==='logo'?21:$width*.21 }}mm;top:{{ $key==='logo'?11:$height*.61 }}mm;width:36mm;height:20mm"><img src="{{ $image }}" style="max-width:36mm;max-height:20mm"/></div>@endforeach
</body></html>
