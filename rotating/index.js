/**
 * Bloc Gutenberg — Texte rotatif
 * Vanilla JS (pas de build step).
 */
( function () {
	var registerBlockType = wp.blocks.registerBlockType;
	var el                = wp.element.createElement;
	var Fragment          = wp.element.Fragment;
	var useBlockProps      = wp.blockEditor.useBlockProps;
	var InspectorControls = wp.blockEditor.InspectorControls;
	var PanelBody         = wp.components.PanelBody;
	var TextControl       = wp.components.TextControl;
	var RangeControl      = wp.components.RangeControl;
	var SelectControl     = wp.components.SelectControl;
	var ToggleControl     = wp.components.ToggleControl;
	var Button            = wp.components.Button;
	var ColorPalette      = wp.components.ColorPalette;

	var COLORS = [
		{ name: 'Blanc',      color: '#ffffff' },
		{ name: 'Rose vif',   color: '#FF2B66' },
		{ name: 'Rouge',      color: '#FF4A33' },
		{ name: 'Magenta',    color: '#DE0F82' },
		{ name: 'Rose pâle',  color: '#FF7E9E' },
		{ name: 'Vert',       color: '#12C896' },
		{ name: 'Vert foncé', color: '#269E89' },
		{ name: 'Bleu gris',  color: '#6076A2' },
		{ name: 'Noir',       color: '#000000' },
	];

	var FONT_LIST = [
		'inherit', 'Outfit, sans-serif', 'Inter, sans-serif',
		'Montserrat, sans-serif', 'Playfair Display, serif',
		'Lora, serif', 'Merriweather, serif',
		'Roboto Mono, monospace', 'Fira Code, monospace',
		'Georgia, serif', 'Arial, sans-serif',
		'system-ui, sans-serif'
	];

	/* ---------- Preview rotation dans l'éditeur ---------- */
	function RotatingPreview( props ) {
		var phrases = props.phrases;
		var effect  = props.effect;
		var dur     = props.transitionDuration;
		var pause   = props.pauseBetween;
		var ref     = wp.element.useRef( null );

		wp.element.useEffect( function () {
			if ( ! ref.current || phrases.length < 1 ) return;

			var stage = ref.current;
			var slots = stage.querySelectorAll( '.abr-phrase' );
			if ( slots.length < 2 ) return;

			var currentSlot = 0;
			var phraseIndex = 0;
			var timer;

			stage.parentElement.classList.remove(
				'abr-effect-slide-up', 'abr-effect-slide-down',
				'abr-effect-fade', 'abr-effect-flip', 'abr-effect-zoom'
			);
			stage.parentElement.classList.add( 'abr-effect-' + effect );
			stage.parentElement.style.setProperty( '--abr-duration', dur + 'ms' );

			slots[0].textContent = phrases[0] || '';
			slots[0].className = 'abr-phrase abr-visible';
			slots[1].textContent = '';
			slots[1].className = 'abr-phrase';

			if ( phrases.length < 2 ) return;

			function rotate() {
				var next = ( phraseIndex + 1 ) % phrases.length;
				var outSlot = slots[ currentSlot ];
				var inSlot  = slots[ 1 - currentSlot ];

				inSlot.textContent = phrases[ next ];
				outSlot.classList.remove( 'abr-visible', 'abr-enter' );
				outSlot.classList.add( 'abr-exit' );
				inSlot.classList.remove( 'abr-exit' );
				inSlot.classList.add( 'abr-enter' );

				setTimeout( function () {
					outSlot.classList.remove( 'abr-exit' );
					outSlot.textContent = '';
					inSlot.classList.remove( 'abr-enter' );
					inSlot.classList.add( 'abr-visible' );
					currentSlot = 1 - currentSlot;
					phraseIndex = next;
					timer = setTimeout( rotate, pause );
				}, dur );
			}

			timer = setTimeout( rotate, pause );
			return function () { clearTimeout( timer ); };
		}, [ phrases, effect, dur, pause ] );

		return el( 'span', { ref: ref, className: 'abr-stage' },
			el( 'span', { className: 'abr-phrase abr-visible' }, phrases[0] || '' ),
			el( 'span', { className: 'abr-phrase' } )
		);
	}

	/* ---------- Edit ---------- */
	function Edit( props ) {
		var attrs = props.attributes;
		var set   = props.setAttributes;

		var blockProps = useBlockProps( {
			className: 'wp-block-studio-rotating-text abr-effect-' + attrs.effect,
			style: {
				fontSize:   attrs.fontSize,
				fontFamily: attrs.fontFamily,
				fontWeight: attrs.fontWeight,
				color:      attrs.textColor,
				textAlign:  attrs.textAlign,
				'--abr-duration': attrs.transitionDuration + 'ms',
			},
		} );

		function updatePhrase( i, v ) {
			var next = attrs.phrases.slice();
			next[ i ] = v;
			set( { phrases: next } );
		}
		function addPhrase() {
			set( { phrases: attrs.phrases.concat( '' ) } );
		}
		function removePhrase( i ) {
			var next = attrs.phrases.slice();
			next.splice( i, 1 );
			set( { phrases: next } );
		}

		return el( Fragment, {},

			el( InspectorControls, {},

				/* Phrases */
				el( PanelBody, { title: 'Phrases', initialOpen: true },
					attrs.phrases.map( function ( phrase, i ) {
						return el( 'div', { key: i, style: { display: 'flex', gap: '6px', marginBottom: '8px', alignItems: 'flex-end' } },
							el( TextControl, {
								label: 'Phrase ' + ( i + 1 ),
								value: phrase,
								onChange: function ( v ) { updatePhrase( i, v ); },
								__nextHasNoMarginBottom: true,
								style: { flex: 1 },
							} ),
							el( Button, {
								icon: 'trash',
								label: 'Supprimer',
								isDestructive: true,
								onClick: function () { removePhrase( i ); },
								disabled: attrs.phrases.length <= 1,
								size: 'small',
							} )
						);
					} ),
					el( Button, {
						variant: 'secondary',
						onClick: addPhrase,
						style: { marginTop: '4px' },
					}, '+ Ajouter une phrase' )
				),

				/* Typographie */
				el( PanelBody, { title: 'Typographie', initialOpen: false },
					el( SelectControl, {
						label: 'Taille de police',
						value: attrs.fontSize,
						options: [
							{ label: 'S — 1.5rem',                       value: '1.5rem' },
							{ label: 'M — clamp(1.5rem, 3vw, 2.5rem)',   value: 'clamp(1.5rem, 3vw, 2.5rem)' },
							{ label: 'L — clamp(2rem, 5vw, 4rem)',       value: 'clamp(2rem, 5vw, 4rem)' },
							{ label: 'XL — clamp(2.5rem, 7vw, 5.5rem)', value: 'clamp(2.5rem, 7vw, 5.5rem)' },
							{ label: 'XXL — clamp(3rem, 9vw, 7rem)',     value: 'clamp(3rem, 9vw, 7rem)' },
						],
						onChange: function ( v ) { set( { fontSize: v } ); },
					} ),
					el( SelectControl, {
						label: 'Famille de police',
						value: FONT_LIST.indexOf( attrs.fontFamily ) > -1 ? attrs.fontFamily : '__custom',
						options: [
							{ label: 'Héritée du thème',     value: 'inherit' },
							{ label: 'Outfit',               value: 'Outfit, sans-serif' },
							{ label: 'Inter',                value: 'Inter, sans-serif' },
							{ label: 'Montserrat',           value: 'Montserrat, sans-serif' },
							{ label: 'Playfair Display',     value: 'Playfair Display, serif' },
							{ label: 'Lora',                 value: 'Lora, serif' },
							{ label: 'Merriweather',         value: 'Merriweather, serif' },
							{ label: 'Roboto Mono',          value: 'Roboto Mono, monospace' },
							{ label: 'Fira Code',            value: 'Fira Code, monospace' },
							{ label: 'Georgia',              value: 'Georgia, serif' },
							{ label: 'Arial',                value: 'Arial, sans-serif' },
							{ label: 'Système (system-ui)',   value: 'system-ui, sans-serif' },
							{ label: 'Personnalisée…',       value: '__custom' },
						],
						onChange: function ( v ) {
							set( { fontFamily: v === '__custom' ? '' : v } );
						},
					} ),
					( attrs.fontFamily === '' || FONT_LIST.indexOf( attrs.fontFamily ) === -1 )
						? el( TextControl, {
							label: 'Nom CSS de la police',
							help: 'Ex : "Poppins, sans-serif"',
							value: attrs.fontFamily,
							onChange: function ( v ) { set( { fontFamily: v } ); },
							__nextHasNoMarginBottom: true,
						} )
						: null,
					el( SelectControl, {
						label: 'Graisse',
						value: attrs.fontWeight,
						options: [
							{ label: 'Thin (100)',       value: '100' },
							{ label: 'Extra Light (200)',value: '200' },
							{ label: 'Light (300)',      value: '300' },
							{ label: 'Regular (400)',    value: '400' },
							{ label: 'Medium (500)',     value: '500' },
							{ label: 'Semi Bold (600)',  value: '600' },
							{ label: 'Bold (700)',       value: '700' },
							{ label: 'Extra Bold (800)', value: '800' },
							{ label: 'Black (900)',      value: '900' },
						],
						onChange: function ( v ) { set( { fontWeight: v } ); },
					} ),
					el( SelectControl, {
						label: 'Alignement',
						value: attrs.textAlign,
						options: [
							{ label: 'Gauche', value: 'left' },
							{ label: 'Centre', value: 'center' },
							{ label: 'Droite', value: 'right' },
						],
						onChange: function ( v ) { set( { textAlign: v } ); },
					} )
				),

				/* Couleur */
				el( PanelBody, { title: 'Couleur du texte', initialOpen: false },
					el( ColorPalette, {
						colors: COLORS,
						value: attrs.textColor,
						onChange: function ( v ) { set( { textColor: v || '#ffffff' } ); },
					} )
				),

				/* Effet & Timing */
				el( PanelBody, { title: 'Effet & Timing', initialOpen: false },
					el( SelectControl, {
						label: 'Effet de transition',
						value: attrs.effect,
						options: [
							{ label: 'Glissement vers le haut', value: 'slide-up' },
							{ label: 'Glissement vers le bas',  value: 'slide-down' },
							{ label: 'Fondu',                   value: 'fade' },
							{ label: 'Retournement (flip)',      value: 'flip' },
							{ label: 'Zoom',                    value: 'zoom' },
						],
						onChange: function ( v ) { set( { effect: v } ); },
					} ),
					el( RangeControl, {
						label: 'Durée de transition (ms)',
						value: attrs.transitionDuration,
						onChange: function ( v ) { set( { transitionDuration: v } ); },
						min: 200, max: 1500, step: 50,
					} ),
					el( RangeControl, {
						label: 'Durée d\'affichage de chaque phrase (ms)',
						value: attrs.pauseBetween,
						onChange: function ( v ) { set( { pauseBetween: v } ); },
						min: 500, max: 8000, step: 100,
					} ),
					el( RangeControl, {
						label: 'Délai de démarrage (ms)',
						help: 'Synchronisation avec les blobs.',
						value: attrs.startDelay,
						onChange: function ( v ) { set( { startDelay: v } ); },
						min: 0, max: 5000, step: 100,
					} ),
					el( ToggleControl, {
						label: 'Boucle infinie',
						checked: attrs.loop,
						onChange: function ( v ) { set( { loop: v } ); },
					} ),
					el( ToggleControl, {
						label: 'Curseur clignotant',
						checked: attrs.showCursor,
						onChange: function ( v ) { set( { showCursor: v } ); },
					} )
				)
			),

			/* --- Preview --- */
			el( 'div', blockProps,
				el( RotatingPreview, {
					phrases: attrs.phrases,
					effect: attrs.effect,
					transitionDuration: attrs.transitionDuration,
					pauseBetween: attrs.pauseBetween,
				} ),
				attrs.showCursor
					? el( 'span', { className: 'abt-cursor', 'aria-hidden': 'true' }, '|' )
					: null
			)
		);
	}

	function Save() {
		return null;
	}

	registerBlockType( 'studio/rotating-text', {
		edit: Edit,
		save: Save,
	} );
} )();
