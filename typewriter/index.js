/**
 * Bloc Gutenberg — Typewriter animé
 * Vanilla JS (pas de JSX, pas de build step).
 */
( function () {
	var registerBlockType = wp.blocks.registerBlockType;
	var el                = wp.element.createElement;
	var Fragment          = wp.element.Fragment;
	var useState          = wp.element.useState;
	var useBlockProps      = wp.blockEditor.useBlockProps;
	var InspectorControls = wp.blockEditor.InspectorControls;
	var PanelBody         = wp.components.PanelBody;
	var TextControl       = wp.components.TextControl;
	var RangeControl      = wp.components.RangeControl;
	var SelectControl     = wp.components.SelectControl;
	var ToggleControl     = wp.components.ToggleControl;
	var Button            = wp.components.Button;
	var ColorPalette      = wp.components.ColorPalette;
	var BaseControl       = wp.components.BaseControl;

	/* ---------- Couleurs par défaut (cohérence avec les blobs) ---------- */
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

	/* ---------- Preview typewriter dans l'éditeur ---------- */
	function TypewriterPreview( props ) {
		var phrases = props.phrases;
		var ref     = wp.element.useRef( null );

		wp.element.useEffect( function () {
			if ( ! ref.current || ! phrases.length ) return;

			var container = ref.current;
			var timer;
			var phraseIndex = 0;
			var isDeleting  = false;
			var charSpans   = [];

			container.innerHTML = '';

			function createChar( c ) {
				var span = document.createElement( 'span' );
				span.className = 'abt-char';
				span.style.transition = 'opacity 180ms ease-out';
				span.textContent = c === ' ' ? '\u00A0' : c;
				return span;
			}

			function clearText() {
				charSpans = [];
				container.innerHTML = '';
			}

			function tick() {
				var phrase = phrases[ phraseIndex ] || '';

				if ( ! isDeleting ) {
					var ch = phrase[ charSpans.length ];
					if ( ch !== undefined ) {
						var span = createChar( ch );
						container.appendChild( span );
						charSpans.push( span );
						void span.offsetWidth;
						span.style.opacity = '1';
					}
					if ( charSpans.length >= phrase.length ) {
						isDeleting = true;
						timer = setTimeout( tick, 1500 );
						return;
					}
					timer = setTimeout( tick, 80 );
				} else {
					var last = charSpans.pop();
					if ( last ) {
						last.style.transition = 'opacity 120ms ease-in';
						last.style.opacity = '0';
						( function ( el ) {
							setTimeout( function () {
								if ( el.parentNode ) el.parentNode.removeChild( el );
							}, 120 );
						} )( last );
					}
					if ( charSpans.length <= 0 ) {
						isDeleting = false;
						phraseIndex = ( phraseIndex + 1 ) % phrases.length;
						timer = setTimeout( function () {
							clearText();
							tick();
						}, 220 );
						return;
					}
					timer = setTimeout( tick, 40 );
				}
			}

			timer = setTimeout( tick, 600 );
			return function () { clearTimeout( timer ); };
		}, [ phrases ] );

		return el( 'span', { ref: ref, className: 'abt-text' } );
	}

	/* ---------- Edit ---------- */
	function Edit( props ) {
		var attrs = props.attributes;
		var set   = props.setAttributes;

		var blockProps = useBlockProps( {
			className: 'wp-block-studio-typewriter',
			style: {
				fontSize:   attrs.fontSize,
				fontFamily: attrs.fontFamily,
				fontWeight: attrs.fontWeight,
				color:      attrs.textColor,
				textAlign:  attrs.textAlign,
			},
		} );

		/* Phrases repeater */
		function updatePhrase( index, value ) {
			var next = attrs.phrases.slice();
			next[ index ] = value;
			set( { phrases: next } );
		}
		function addPhrase() {
			set( { phrases: attrs.phrases.concat( '' ) } );
		}
		function removePhrase( index ) {
			var next = attrs.phrases.slice();
			next.splice( index, 1 );
			set( { phrases: next } );
		}

		return el( Fragment, {},

			/* --- Sidebar --- */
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
							{ label: 'S — 1.5rem',                         value: '1.5rem' },
							{ label: 'M — clamp(1.5rem, 3vw, 2.5rem)',     value: 'clamp(1.5rem, 3vw, 2.5rem)' },
							{ label: 'L — clamp(2rem, 5vw, 4rem)',         value: 'clamp(2rem, 5vw, 4rem)' },
							{ label: 'XL — clamp(2.5rem, 7vw, 5.5rem)',   value: 'clamp(2.5rem, 7vw, 5.5rem)' },
							{ label: 'XXL — clamp(3rem, 9vw, 7rem)',      value: 'clamp(3rem, 9vw, 7rem)' },
						],
						onChange: function ( v ) { set( { fontSize: v } ); },
					} ),
					el( SelectControl, {
						label: 'Famille de police',
						value: [ 'inherit', 'Outfit, sans-serif', 'Inter, sans-serif',
							'Montserrat, sans-serif', 'Playfair Display, serif',
							'Lora, serif', 'Merriweather, serif',
							'Roboto Mono, monospace', 'Fira Code, monospace',
							'Georgia, serif', 'Arial, sans-serif',
							'system-ui, sans-serif' ].indexOf( attrs.fontFamily ) > -1
							? attrs.fontFamily
							: '__custom',
						options: [
							{ label: 'Héritée du thème',              value: 'inherit' },
							{ label: 'Outfit',                        value: 'Outfit, sans-serif' },
							{ label: 'Inter',                         value: 'Inter, sans-serif' },
							{ label: 'Montserrat',                    value: 'Montserrat, sans-serif' },
							{ label: 'Playfair Display',              value: 'Playfair Display, serif' },
							{ label: 'Lora',                          value: 'Lora, serif' },
							{ label: 'Merriweather',                  value: 'Merriweather, serif' },
							{ label: 'Roboto Mono',                   value: 'Roboto Mono, monospace' },
							{ label: 'Fira Code',                     value: 'Fira Code, monospace' },
							{ label: 'Georgia',                       value: 'Georgia, serif' },
							{ label: 'Arial',                         value: 'Arial, sans-serif' },
							{ label: 'Système (system-ui)',            value: 'system-ui, sans-serif' },
							{ label: 'Personnalisée…',                value: '__custom' },
						],
						onChange: function ( v ) {
							set( { fontFamily: v === '__custom' ? '' : v } );
						},
					} ),
					( attrs.fontFamily === '' || [ 'inherit', 'Outfit, sans-serif', 'Inter, sans-serif',
						'Montserrat, sans-serif', 'Playfair Display, serif',
						'Lora, serif', 'Merriweather, serif',
						'Roboto Mono, monospace', 'Fira Code, monospace',
						'Georgia, serif', 'Arial, sans-serif',
						'system-ui, sans-serif' ].indexOf( attrs.fontFamily ) === -1 )
						? el( TextControl, {
							label: 'Nom CSS de la police',
							help: 'Ex : "Poppins, sans-serif" — la police doit être chargée par le thème ou un plugin.',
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

				/* Timing */
				el( PanelBody, { title: 'Vitesse & Timing', initialOpen: false },
					el( RangeControl, {
						label: 'Vitesse de frappe (ms/car.)',
						value: attrs.typingSpeed,
						onChange: function ( v ) { set( { typingSpeed: v } ); },
						min: 20, max: 200, step: 10,
					} ),
					el( RangeControl, {
						label: 'Vitesse d\'effacement (ms/car.)',
						value: attrs.deletingSpeed,
						onChange: function ( v ) { set( { deletingSpeed: v } ); },
						min: 10, max: 100, step: 5,
					} ),
					el( RangeControl, {
						label: 'Pause entre les phrases (ms)',
						value: attrs.pauseBetween,
						onChange: function ( v ) { set( { pauseBetween: v } ); },
						min: 500, max: 5000, step: 100,
					} ),
					el( RangeControl, {
						label: 'Délai de démarrage (ms)',
						help: 'Temps avant la première frappe — permet de synchroniser avec l\'animation des blobs.',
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
				el( TypewriterPreview, { phrases: attrs.phrases } ),
				attrs.showCursor
					? el( 'span', { className: 'abt-cursor', 'aria-hidden': 'true' }, '|' )
					: null
			)
		);
	}

	/* ---------- Save (dynamic via render.php) ---------- */
	function Save() {
		return null;
	}

	/* ---------- Register ---------- */
	registerBlockType( 'studio/typewriter', {
		edit: Edit,
		save: Save,
	} );
} )();
