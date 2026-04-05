/**
 * Bloc Gutenberg — Fond aquarelle
 * SVG animé avec coups de pinceau progressifs.
 */
( function () {
	var registerBlockType = wp.blocks.registerBlockType;
	var el               = wp.element.createElement;
	var Fragment         = wp.element.Fragment;
	var useBlockProps     = wp.blockEditor.useBlockProps;
	var InnerBlocks      = wp.blockEditor.InnerBlocks;
	var InspectorControls = wp.blockEditor.InspectorControls;
	var PanelBody        = wp.components.PanelBody;
	var RangeControl     = wp.components.RangeControl;
	var ToggleControl    = wp.components.ToggleControl;

	/* ------------------------------------------------------------ */
	/* SVG aquarelle inline                                          */
	/* ------------------------------------------------------------ */
	var SVG = '<svg class="wc-svg" viewBox="0 0 1400 900" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice" width="100%" height="100%">'
	+'<defs>'
	+'<filter id="wc-paint" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">'
	+'<feTurbulence type="turbulence" baseFrequency="0.015 0.025" numOctaves="3" seed="2" result="turb"/>'
	+'<feDisplacementMap in="SourceGraphic" in2="turb" scale="18" xChannelSelector="R" yChannelSelector="G" result="displaced"/>'
	+'<feGaussianBlur in="displaced" stdDeviation="1.5" result="soft"/>'
	+'<feComposite in="soft" in2="SourceGraphic" operator="atop"/>'
	+'</filter>'
	+'<filter id="wc-wash" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">'
	+'<feTurbulence type="turbulence" baseFrequency="0.012 0.02" numOctaves="2" seed="5" result="turb"/>'
	+'<feDisplacementMap in="SourceGraphic" in2="turb" scale="24" xChannelSelector="R" yChannelSelector="G" result="displaced"/>'
	+'<feGaussianBlur in="displaced" stdDeviation="3" result="soft"/>'
	+'<feComposite in="soft" in2="SourceGraphic" operator="atop"/>'
	+'</filter>'
	+'</defs>'

	/* Couche 1 — Lavis de fond */
	+'<g filter="url(#wc-wash)">'
	+'<path class="wc-stroke wc-L1" style="--wc-delay:0s;--wc-dur:3.5s" d="M-80,200 C150,180 350,220 550,195 C750,170 1000,210 1200,190 C1300,180 1400,200 1500,195" stroke="rgba(45,212,191,0.12)" stroke-width="120" stroke-linecap="round" fill="none"/>'
	+'<path class="wc-stroke wc-L1" style="--wc-delay:0.6s;--wc-dur:3.8s" d="M-60,340 C200,320 400,360 650,335 C850,315 1050,350 1250,330 C1380,320 1450,340 1500,335" stroke="rgba(20,184,166,0.10)" stroke-width="140" stroke-linecap="round" fill="none"/>'
	+'<path class="wc-stroke wc-L1" style="--wc-delay:1.2s;--wc-dur:3.2s" d="M-50,480 C180,460 380,500 600,475 C800,455 1000,490 1200,470 C1350,460 1450,480 1500,475" stroke="rgba(34,211,238,0.08)" stroke-width="130" stroke-linecap="round" fill="none"/>'
	+'</g>'

	/* Couche 2 — Aplats principaux */
	+'<g filter="url(#wc-paint)">'
	+'<path class="wc-stroke wc-L2" style="--wc-delay:1.0s;--wc-dur:2.8s" d="M-40,130 C120,115 280,145 480,125 C680,105 850,140 1050,120 C1200,108 1350,132 1480,125" stroke="rgba(45,212,191,0.28)" stroke-width="70" stroke-linecap="round" fill="none"/>'
	+'<path class="wc-stroke wc-L2" style="--wc-delay:1.6s;--wc-dur:2.5s" d="M30,220 C200,205 380,235 560,215 C740,195 920,228 1100,212 C1250,200 1380,225 1460,218" stroke="rgba(34,211,238,0.25)" stroke-width="65" stroke-linecap="round" fill="none"/>'
	+'<path class="wc-stroke wc-L2" style="--wc-delay:2.1s;--wc-dur:2.6s" d="M-20,310 C170,295 340,325 520,305 C700,285 900,320 1080,300 C1220,288 1370,312 1470,305" stroke="rgba(15,148,136,0.22)" stroke-width="60" stroke-linecap="round" fill="none"/>'
	+'<path class="wc-stroke wc-L2" style="--wc-delay:2.5s;--wc-dur:2.4s" d="M80,270 C240,258 420,280 600,264 C780,248 960,275 1140,260 C1300,250 1420,268 1480,264" stroke="rgba(110,231,183,0.18)" stroke-width="50" stroke-linecap="round" fill="none"/>'
	+'<path class="wc-stroke wc-L2" style="--wc-delay:2.9s;--wc-dur:2.2s" d="M400,520 C580,505 750,535 930,515 C1100,498 1250,530 1380,518 C1430,514 1470,522 1500,520" stroke="rgba(125,211,252,0.20)" stroke-width="55" stroke-linecap="round" fill="none"/>'
	+'<path class="wc-stroke wc-L2" style="--wc-delay:3.2s;--wc-dur:2.3s" d="M60,175 C250,162 440,190 640,172 C820,156 1000,185 1180,168 C1320,156 1430,178 1480,172" stroke="rgba(45,212,191,0.20)" stroke-width="55" stroke-linecap="round" fill="none"/>'
	+'</g>'

	/* Couche 3 — Détails */
	+'<g filter="url(#wc-paint)">'
	+'<path class="wc-stroke wc-L3" style="--wc-delay:3.8s;--wc-dur:1.8s" d="M200,100 C380,88 560,115 740,95 C920,78 1080,108 1200,92" stroke="rgba(20,184,166,0.30)" stroke-width="35" stroke-linecap="round" fill="none"/>'
	+'<path class="wc-stroke wc-L3" style="--wc-delay:4.2s;--wc-dur:1.6s" d="M100,250 C300,238 500,262 700,245 C880,230 1050,258 1200,242" stroke="rgba(6,182,212,0.25)" stroke-width="30" stroke-linecap="round" fill="none"/>'
	+'<path class="wc-stroke wc-L3" style="--wc-delay:4.5s;--wc-dur:1.5s" d="M50,380 C200,370 380,395 560,375 C720,360 880,385 1000,372" stroke="rgba(254,215,170,0.12)" stroke-width="40" stroke-linecap="round" fill="none"/>'
	+'<path class="wc-stroke wc-L3" style="--wc-delay:4.8s;--wc-dur:1.6s" d="M600,580 C780,568 960,592 1140,575 C1280,562 1380,585 1460,575" stroke="rgba(96,165,250,0.22)" stroke-width="35" stroke-linecap="round" fill="none"/>'
	+'<path class="wc-stroke wc-L3" style="--wc-delay:5.0s;--wc-dur:1.4s" d="M-30,160 C80,150 180,168 300,155 C420,142 520,165 620,152" stroke="rgba(187,247,208,0.15)" stroke-width="28" stroke-linecap="round" fill="none"/>'
	+'<path class="wc-stroke wc-L3" style="--wc-delay:5.3s;--wc-dur:1.2s" d="M300,190 C450,180 600,200 750,185 C900,170 1050,195 1150,182" stroke="rgba(34,211,238,0.18)" stroke-width="22" stroke-linecap="round" fill="none"/>'
	+'</g>'

	/* Couche 4 — Éclaboussures */
	+'<g filter="url(#wc-paint)">'
	+'<path class="wc-stroke wc-L4" style="--wc-delay:5.6s;--wc-dur:0.6s" d="M180,140 C220,135 280,148 340,138" stroke="rgba(20,184,166,0.20)" stroke-width="15" stroke-linecap="round" fill="none"/>'
	+'<path class="wc-stroke wc-L4" style="--wc-delay:5.8s;--wc-dur:0.5s" d="M850,280 C900,272 960,288 1020,278" stroke="rgba(45,212,191,0.18)" stroke-width="12" stroke-linecap="round" fill="none"/>'
	+'<path class="wc-stroke wc-L4" style="--wc-delay:5.9s;--wc-dur:0.5s" d="M500,420 C560,412 640,428 700,415" stroke="rgba(125,211,252,0.16)" stroke-width="14" stroke-linecap="round" fill="none"/>'
	+'</g>'
	+'</svg>';

	/* ------------------------------------------------------------ */
	/* Edit                                                          */
	/* ------------------------------------------------------------ */
	function Edit( props ) {
		var a = props.attributes, set = props.setAttributes;

		var blockProps = useBlockProps({
			className: 'wp-block-studio-watercolor-bg',
		});

		return el( Fragment, {},
			el( InspectorControls, {},
				el( PanelBody, { title: 'Aquarelle', initialOpen: true },
					el( RangeControl, {
						label: 'Vitesse du pinceau (s)',
						help: 'Durée de référence d\'un coup de pinceau. Plus bas = plus rapide.',
						value: a.brushSpeed,
						onChange: function(v){ set({ brushSpeed: v }); },
						min: 0.5, max: 8, step: 0.5,
					}),
					el( RangeControl, {
						label: 'Opacité globale (%)',
						value: a.opacity,
						onChange: function(v){ set({ opacity: v }); },
						min: 10, max: 100, step: 5,
					}),
					el( ToggleControl, {
						label: 'Bouton « Rejouer »',
						checked: a.replayButton,
						onChange: function(v){ set({ replayButton: v }); },
					})
				)
			),
			el( 'div', blockProps,
				el( 'div', {
					className: 'wc-layer',
					style: { opacity: a.opacity / 100 },
					'aria-hidden': 'true',
					dangerouslySetInnerHTML: { __html: SVG },
				}),
				el( 'div', { className: 'wc-content' },
					el( InnerBlocks, {
						template: [
							[ 'core/heading', { level: 2, placeholder: 'Titre…' } ],
							[ 'core/paragraph', { placeholder: 'Contenu…' } ],
						],
					})
				)
			)
		);
	}

	function Save() {
		return el( 'div', useBlockProps.save(), el( InnerBlocks.Content ) );
	}

	registerBlockType( 'studio/watercolor-bg', { edit: Edit, save: Save } );
} )();
