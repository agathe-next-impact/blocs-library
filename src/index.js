/**
 * Bloc Gutenberg — Section fond animé (taches de peinture)
 * Redistribution des blobs : rectangles (bords) et triangles (coins).
 */
( function () {
	const { registerBlockType } = wp.blocks;
	const { InnerBlocks, InspectorControls, useBlockProps } = wp.blockEditor;
	const { PanelBody, RangeControl, SelectControl, ToggleControl, BaseControl } = wp.components;
	const { createElement: el, Fragment, useMemo } = wp.element;

	/* ------------------------------------------------------------------ */
	/* Données des 32 blobs                                                */
	/* ------------------------------------------------------------------ */
	var BLOBS = [
		{ d:0.15, s:'G', f:'#269E89', o:'.92', x:14, y:310, r:8, sx:0.47, sy:0.41 },
		{ d:0.3, s:'C', f:'#FF2B66', o:'.9', x:28, y:132, r:-12, sx:0.60, sy:0.52 },
		{ d:0.45, s:'A', f:'#FF4A33', o:'1', x:48, y:62, r:5, sx:0.91, sy:0.76 },
		{ d:0.6, s:'E', f:'#269E89', o:'.88', x:52, y:208, r:-22, sx:0.71, sy:0.60 },
		{ d:0.75, s:'B', f:'#12C896', o:'.94', x:55, y:362, r:7, sx:0.82, sy:0.69 },
		{ d:0.9, s:'D', f:'#DE0F82', o:'.92', x:78, y:282, r:-6, sx:0.76, sy:0.64 },
		{ d:1.05, s:'F', f:'#FF4A33', o:'.9', x:85, y:405, r:-18, sx:0.53, sy:0.47 },
		{ d:1.2, s:'H', f:'#DE0F82', o:'.88', x:92, y:102, r:18, sx:0.67, sy:0.56 },
		{ d:1.35, s:'C', f:'#12C896', o:'.95', x:102, y:48, r:22, sx:0.58, sy:0.44 },
		{ d:1.5, s:'A', f:'#FF2B66', o:'.9', x:112, y:180, r:12, sx:0.60, sy:0.51 },
		{ d:1.65, s:'G', f:'#FF7E9E', o:'.88', x:130, y:335, r:-22, sx:0.71, sy:0.60 },
		{ d:1.8, s:'E', f:'#FF7E9E', o:'.9', x:142, y:248, r:22, sx:0.60, sy:0.52 },
		{ d:1.95, s:'B', f:'#6076A2', o:'.88', x:147, y:80, r:32, sx:0.49, sy:0.58 },
		{ d:2.1, s:'D', f:'#12C896', o:'.92', x:158, y:390, r:-12, sx:0.60, sy:0.52 },
		{ d:2.25, s:'H', f:'#12C896', o:'.94', x:168, y:162, r:28, sx:0.64, sy:0.56 },
		{ d:2.4, s:'F', f:'#FF4A33', o:'.9', x:182, y:102, r:-18, sx:0.53, sy:0.47 },
		{ d:2.55, s:'A', f:'#FF4A33', o:'.88', x:198, y:295, r:18, sx:0.62, sy:0.53 },
		{ d:2.7, s:'C', f:'#269E89', o:'.92', x:208, y:198, r:-12, sx:0.56, sy:0.49 },
		{ d:2.85, s:'G', f:'#269E89', o:'.9', x:218, y:375, r:12, sx:0.66, sy:0.56 },
		{ d:3.0, s:'E', f:'#FF7E9E', o:'.88', x:250, y:425, r:22, sx:0.50, sy:0.43 },
		{ d:3.15, s:'B', f:'#DE0F82', o:'.9', x:252, y:232, r:-6, sx:0.54, sy:0.48 },
		{ d:3.3, s:'D', f:'#FF2B66', o:'.88', x:262, y:158, r:32, sx:0.51, sy:0.44 },
		{ d:3.45, s:'F', f:'#FF7E9E', o:'.9', x:286, y:320, r:-18, sx:0.60, sy:0.51 },
		{ d:3.6, s:'A', f:'#DE0F82', o:'.88', x:292, y:404, r:-12, sx:0.57, sy:0.49 },
		{ d:3.75, s:'C', f:'#DE0F82', o:'.9', x:312, y:430, r:6, sx:0.42, sy:0.37 },
		{ d:3.9, s:'H', f:'#FF4A33', o:'.88', x:322, y:260, r:22, sx:0.53, sy:0.47 },
		{ d:4.05, s:'G', f:'#12C896', o:'.92', x:354, y:350, r:6, sx:0.50, sy:0.43 },
		{ d:4.2, s:'E', f:'#FF7E9E', o:'.88', x:375, y:300, r:-22, sx:0.48, sy:0.41 },
		{ d:4.35, s:'B', f:'#FF7865', o:'.9', x:390, y:388, r:18, sx:0.53, sy:0.47 },
		{ d:4.5, s:'D', f:'#12C896', o:'.88', x:426, y:352, r:-6, sx:0.44, sy:0.39 },
		{ d:4.65, s:'F', f:'#FF7E9E', o:'.9', x:442, y:372, r:18, sx:0.38, sy:0.33 },
		{ d:4.8, s:'A', f:'#269E89', o:'.88', x:468, y:408, r:-22, sx:0.33, sy:0.29 }
	];

	var W = 680, H = 450, HW = 340, HH = 225;

	/* ------------------------------------------------------------------ */
	/* Fonctions de mapping : (u,v) ∈ [0,1]² → (x,y) dans le viewBox     */
	/* Rectangles pour les bords, triangles pour les coins.                */
	/*                                                                     */
	/* Coins : le triangle couvre la MOITIÉ du conteneur.                  */
	/* Ex. bottom-left : apex en haut-gauche (0,0), base = tout le bord   */
	/* bas (0,H)→(W,H). À chaque hauteur y, la largeur disponible croît   */
	/* linéairement de 10% (spread mini) à 100%.                           */
	/* ------------------------------------------------------------------ */
	var MIN = 0.1; /* spread minimum aux apex pour éviter l'empilement */

	var MAPPERS = {
		'center': function (u,v) { return [ u*W, v*H ]; },

		/* Bords — rectangles (demi-conteneur) */
		'top-center':    function (u,v) { return [ u*W,       v*HH ]; },
		'bottom-center': function (u,v) { return [ u*W,       HH + v*HH ]; },
		'center-left':   function (u,v) { return [ u*HW,      v*H ]; },
		'center-right':  function (u,v) { return [ HW + u*HW, v*H ]; },

		/* bottom-left : apex (0,0), base (0,H)→(W,H)                    */
		/* v=0 → haut (largeur ~10%), v=1 → bas (pleine largeur)         */
		'bottom-left': function (u,v) {
			var spread = (MIN + (1-MIN) * v) * W;
			return [ u * spread,  v * H ];
		},
		/* bottom-right : apex (W,0), base (0,H)→(W,H)                   */
		'bottom-right': function (u,v) {
			var spread = (MIN + (1-MIN) * v) * W;
			return [ W - spread + u * spread,  v * H ];
		},
		/* top-left : apex (0,H), base (0,0)→(W,0)                       */
		/* v=0 → haut (pleine largeur), v=1 → bas (largeur ~10%)         */
		'top-left': function (u,v) {
			var spread = (MIN + (1-MIN) * (1-v)) * W;
			return [ u * spread,  v * H ];
		},
		/* top-right : apex (W,H), base (0,0)→(W,0)                      */
		'top-right': function (u,v) {
			var spread = (MIN + (1-MIN) * (1-v)) * W;
			return [ W - spread + u * spread,  v * H ];
		},
	};

	/* ------------------------------------------------------------------ */
	/* SVG defs                                                            */
	/* ------------------------------------------------------------------ */
	var SVG_DEFS = '<defs>'
		+'<path id="abb-pA" d="M88,5C96,-25,72,-68,30,-62C-10,-56,-18,-78,-62,-56C-95,-34,-88,5,-85,30C-82,55,-70,80,-40,85C-10,90,15,70,45,80C75,90,80,35,88,5Z"/>'
		+'<path id="abb-pB" d="M50,5C58,-30,42,-75,10,-86C-22,-97,-55,-70,-60,-40C-65,-10,-80,10,-70,42C-60,74,-36,96,-6,95C24,94,48,72,56,48C62,24,42,40,50,5Z"/>'
		+'<path id="abb-pC" d="M65,0C78,-35,58,-70,20,-66C-8,-62,8,-36,-14,-50C-36,-64,-70,-56,-78,-26C-86,4,-74,38,-52,54C-30,70,-6,58,14,74C34,90,58,74,68,48C74,22,52,35,65,0Z"/>'
		+'<path id="abb-pD" d="M60,14C76,-16,60,-52,30,-58C0,-64,-16,-48,-40,-52C-64,-56,-82,-40,-86,-14C-90,12,-78,38,-58,54C-38,70,-12,64,14,74C40,84,60,64,68,38C72,20,44,44,60,14Z"/>'
		+'<path id="abb-pE" d="M80,20C88,-12,68,-46,42,-60C16,-74,-14,-70,-30,-50C-46,-30,-38,-2,-54,18C-70,38,-86,54,-70,72C-54,90,-16,88,14,78C44,68,68,82,82,60C92,38,72,52,80,20Z"/>'
		+'<path id="abb-pF" d="M54,8C60,-22,44,-52,20,-56C-6,-60,-26,-50,-48,-30C-70,-10,-66,18,-60,38C-54,58,-32,72,-6,70C20,68,38,58,52,40C60,24,48,38,54,8Z"/>'
		+'<path id="abb-pG" d="M84,8C94,-16,74,-42,44,-44C14,-46,-8,-36,-34,-44C-60,-52,-90,-40,-94,-16C-98,8,-84,30,-58,38C-32,46,-6,32,20,40C46,48,70,42,82,22C88,10,74,32,84,8Z"/>'
		+'<path id="abb-pH" d="M64,2C80,-26,64,-62,34,-66C4,-70,-6,-50,-28,-56C-50,-62,-74,-50,-82,-26C-90,-2,-78,24,-68,44C-58,64,-28,78,2,74C32,70,54,82,72,62C82,50,48,30,64,2Z"/>'
		+'</defs>';

	function buildSvg( position ) {
		var mapper = MAPPERS[ position ] || MAPPERS['center'];
		var blobs = BLOBS.map(function (b) {
			var u = b.x / W, v = b.y / H;
			var p = mapper( u, v );
			var nx = Math.round( p[0] ), ny = Math.round( p[1] );
			return '<g class="abb-b" style="animation-delay:'+b.d+'s">'
				+'<use href="#abb-p'+b.s+'" fill="'+b.f+'" fill-opacity="'+b.o+'"'
				+' transform="translate('+nx+','+ny+') rotate('+b.r+') scale('+b.sx+','+b.sy+')"/></g>';
		}).join('\n');
		return '<svg class="abb-svg" width="100%" height="100%" viewBox="0 0 680 450"'
			+' xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">'
			+SVG_DEFS+blobs+'</svg>';
	}

	/* ------------------------------------------------------------------ */
	/* UI : grille 3×3 + schéma de zone                                    */
	/* ------------------------------------------------------------------ */
	const SPEED_MAP = { slow:1.8, normal:1, fast:0.5 };

	var POS_LABELS = {
		'top-left':'↖ Haut-gauche','top-center':'↑ Haut-centre','top-right':'↗ Haut-droit',
		'center-left':'← Centre-gauche','center':'● Plein écran','center-right':'→ Centre-droit',
		'bottom-left':'↙ Bas-gauche','bottom-center':'↓ Bas-centre','bottom-right':'↘ Bas-droit',
	};
	var POS_GRID = [
		['top-left','top-center','top-right'],
		['center-left','center','center-right'],
		['bottom-left','bottom-center','bottom-right'],
	];
	var ZONE_HINTS = {
		'top-left':'Triangle haut-gauche','top-center':'Moitié haute','top-right':'Triangle haut-droit',
		'center-left':'Moitié gauche','center':'Tout le conteneur','center-right':'Moitié droite',
		'bottom-left':'Triangle bas-gauche','bottom-center':'Moitié basse','bottom-right':'Triangle bas-droit',
	};

	/* SVG miniature de la zone — montre la forme réelle (rectangle ou triangle) */
	var ZONE_SVG = {
		'center':        '<rect x="0" y="0" width="60" height="40" fill="rgba(0,124,186,0.25)"/>',
		'top-center':    '<rect x="0" y="0" width="60" height="20" fill="rgba(0,124,186,0.25)"/>',
		'bottom-center': '<rect x="0" y="20" width="60" height="20" fill="rgba(0,124,186,0.25)"/>',
		'center-left':   '<rect x="0" y="0" width="30" height="40" fill="rgba(0,124,186,0.25)"/>',
		'center-right':  '<rect x="30" y="0" width="30" height="40" fill="rgba(0,124,186,0.25)"/>',
		'bottom-left':   '<polygon points="0,0 0,40 60,40" fill="rgba(0,124,186,0.25)"/>',
		'bottom-right':  '<polygon points="60,0 0,40 60,40" fill="rgba(0,124,186,0.25)"/>',
		'top-left':      '<polygon points="0,0 60,0 0,40" fill="rgba(0,124,186,0.25)"/>',
		'top-right':     '<polygon points="0,0 60,0 60,40" fill="rgba(0,124,186,0.25)"/>',
	};

	function PositionGrid( props ) {
		var cur = props.value || 'center';
		var cells = [];
		POS_GRID.forEach(function(row){ row.forEach(function(pos){
			var on = pos===cur;
			cells.push(el('button',{key:pos,type:'button',
				style:{width:'100%',aspectRatio:'1',border:'1.5px solid '+(on?'#007cba':'#ccc'),borderRadius:'3px',background:on?'#007cba':'#f0f0f0',cursor:'pointer',padding:0,position:'relative'},
				title:POS_LABELS[pos],'aria-label':POS_LABELS[pos],'aria-pressed':String(on),
				onClick:function(){props.onChange(pos);}
			}, el('span',{style:{width:on?'10px':'6px',height:on?'10px':'6px',borderRadius:'50%',background:on?'#fff':'#999',position:'absolute',top:'50%',left:'50%',transform:'translate(-50%,-50%)'}}) ));
		});});

		var zoneSvg = '<svg viewBox="0 0 60 40" xmlns="http://www.w3.org/2000/svg">'
			+'<rect x="0" y="0" width="60" height="40" fill="none" stroke="#ccc" stroke-width="1"/>'
			+'<line x1="30" y1="0" x2="30" y2="40" stroke="#ddd" stroke-width="0.5"/>'
			+'<line x1="0" y1="20" x2="60" y2="20" stroke="#ddd" stroke-width="0.5"/>'
			+(ZONE_SVG[cur]||'')+'</svg>';

		return el(BaseControl,{label:'Position des blobs',__nextHasNoMarginBottom:true},
			el('div',{style:{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:'3px',maxWidth:'120px',margin:'8px auto'}},cells),
			el('div',{style:{maxWidth:'90px',margin:'10px auto 4px'},dangerouslySetInnerHTML:{__html:zoneSvg}}),
			el('div',{style:{textAlign:'center',fontSize:'11px',color:'#757575',marginTop:'2px'}},ZONE_HINTS[cur])
		);
	}

	/* ------------------------------------------------------------------ */
	/* Edit                                                                */
	/* ------------------------------------------------------------------ */
	function EditBlock( props ) {
		var a = props.attributes, set = props.setAttributes;
		var pos = a.blobPosition || 'center';
		var blockProps = useBlockProps({ className:'wp-block-studio-animated-bg abb-dir-'+(a.animationDirection||'center') });
		var svgHtml = useMemo(function(){ return buildSvg(pos); },[pos]);

		return el(Fragment,{},
			el(InspectorControls,{},
				el(PanelBody,{title:'Fond animé',initialOpen:true},
					el(RangeControl,{label:'Opacité (%)',value:a.svgOpacity,onChange:function(v){set({svgOpacity:v});},min:10,max:100,step:5}),
					el(RangeControl,{label:'Échelle (%)',value:a.svgScale,onChange:function(v){set({svgScale:v});},min:50,max:200,step:10}),
					el(SelectControl,{label:'Vitesse',value:a.animationSpeed,options:[{label:'Lente',value:'slow'},{label:'Normale',value:'normal'},{label:'Rapide',value:'fast'}],onChange:function(v){set({animationSpeed:v});}}),
					el(SelectControl,{label:'Direction',value:a.animationDirection||'center',options:[
						{label:'Centre',value:'center'},{label:'Bas → Haut',value:'b-to-t'},{label:'Haut → Bas',value:'t-to-b'},
						{label:'Gauche → Droite',value:'l-to-r'},{label:'Droite → Gauche',value:'r-to-l'},
						{label:'↘→↖',value:'br-to-tl'},{label:'↙→↗',value:'bl-to-tr'},{label:'↗→↙',value:'tr-to-bl'},{label:'↖→↘',value:'tl-to-br'},
					],onChange:function(v){set({animationDirection:v});}}),
					el(ToggleControl,{label:'Bouton Rejouer',checked:a.replayButton,onChange:function(v){set({replayButton:v});}})
				),
				el(PanelBody,{title:'Position des blobs',initialOpen:false},
					el(PositionGrid,{value:pos,onChange:function(v){set({blobPosition:v});}})
				)
			),
			el('div',blockProps,
				el('div',{className:'abb-svg-layer abb-speed-'+a.animationSpeed,style:{opacity:a.svgOpacity/100,transform:'scale('+(a.svgScale/100)+')'},'aria-hidden':'true',dangerouslySetInnerHTML:{__html:svgHtml}}),
				el('div',{className:'abb-content'},el(InnerBlocks,{template:[['core/heading',{level:2,placeholder:'Titre…',textColor:'white'}],['core/paragraph',{placeholder:'Contenu par-dessus…'}]]}))
			)
		);
	}

	function SaveBlock(){ return el('div',useBlockProps.save(),el(InnerBlocks.Content)); }
	registerBlockType('studio/animated-bg',{edit:EditBlock,save:SaveBlock});
})();
