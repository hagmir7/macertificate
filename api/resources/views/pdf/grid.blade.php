@php
 $color=$data['color']??$spec['theme']['primary'];$portrait=($data['orientation']??$spec['page']['orientation'])==='portrait';
 $width=$data['paper']==='Letter'?279.4:297;$height=$data['paper']==='Letter'?215.9:210;if($portrait){[$width,$height]=[$height,$width];}
 $rowHeight=($height-73)/($spec['grid']['rows']-1);
@endphp
<html lang="{{ $data['locale'] }}" dir="{{ $data['locale']==='ar'?'rtl':'ltr' }}"><head><style>body{font-family:{{ $fontFamily }};color:{{ $spec['theme']['text'] }};background:{{ ($data['transparent']??false)?'transparent':'#fffefb' }}}table{font-family:{{ $fontFamily }};width:100%;border-collapse:collapse;table-layout:fixed}td{font-family:{{ $fontFamily }};border:0.25mm solid #b5c3b6;height:{{ $rowHeight }}mm;padding:2mm;font-size:{{ 16*$width/1122*72/25.4 }}pt;vertical-align:top}.head{background:#edf2e8;color:{{ $color }};height:12mm;font-weight:bold}</style></head><body>
@include('pdf.decoration')
<div style="position:absolute;left:10mm;top:14.5mm;width:{{ $width-20 }}mm;text-align:center;color:{{ $color }};font-size:29pt">{{ $data['values']['title']??$spec['name'] }}</div>
<div style="position:absolute;left:17.2mm;top:41mm;width:{{ $width-34.4 }}mm"><table>
@for($r=0;$r<$spec['grid']['rows'];$r++)<tr>@for($c=0;$c<$spec['grid']['columns'];$c++)<td class="{{ $r===0?'head':'' }}">{{ $r===0?(['en'=>['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],'fr'=>['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi','Dimanche'],'ar'=>['الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت','الأحد']][$data['locale']][$c]):($data['cells'][($r-1)*$spec['grid']['columns']+$c]??'') }}</td>@endfor</tr>@endfor
</table></div></body></html>
