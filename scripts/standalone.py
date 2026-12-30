from pathlib import Path
import base64,re
dist=Path('dist')
assets=dist/'assets'
page=(dist/'index.html').read_text(encoding='utf-8')
page=page.replace("/mark.svg","data:image/svg+xml;base64,"+base64.b64encode((dist/"mark.svg").read_bytes()).decode())
css=next(assets.glob('*.css')).read_text(encoding='utf-8')
for font in assets.glob('*.woff2'):
 css=css.replace('/assets/'+font.name,'data:font/woff2;base64,'+base64.b64encode(font.read_bytes()).decode())
js=next(assets.glob('*.js')).read_text(encoding='utf-8').replace('</script','<\\/script')
page=re.sub(r'<script.*?</script>|<link rel="stylesheet"[^>]*>','',page)
page=page.replace('</head>','<style>'+css+'</style></head>').replace('</body>','<script type="module">'+js+'</script></body>')
licenses='\n'.join(p.read_text(encoding='utf-8') for p in [*Path('node_modules/@fontsource-variable').glob('*/LICENSE'),Path('node_modules/react/LICENSE'),Path('node_modules/react-dom/LICENSE'),Path('node_modules/lucide-react/LICENSE')])
Path('LifeLekka.html').write_text(page+'\n<!--'+licenses.replace('--','—')+'-->',encoding='utf-8')
