/**
 * View script — Texte rotatif.
 *
 * Utilise deux <span> empilés (slot A et slot B).
 * À chaque rotation, le slot actif reçoit .abr-exit,
 * le slot suivant reçoit le texte + .abr-enter.
 * Après la transition, on nettoie les classes et on swap les rôles.
 */
( function () {
	'use strict';

	function initRotating( block ) {
		var stage = block.querySelector( '.abr-stage' );
		if ( ! stage ) return;

		var slots = stage.querySelectorAll( '.abr-phrase' );
		if ( slots.length < 2 ) return;

		var phrases            = JSON.parse( block.dataset.phrases || '[""]' );
		var pauseBetween       = parseInt( block.dataset.pauseBetween, 10 )       || 2500;
		var startDelay         = parseInt( block.dataset.startDelay, 10 )         || 1000;
		var transitionDuration = parseInt( block.dataset.transitionDuration, 10 ) || 600;
		var effect             = block.dataset.effect || 'slide-up';
		var loop               = block.dataset.loop !== '0';

		if ( phrases.length < 2 && ! loop ) return;

		/* Appliquer la classe d'effet et la durée CSS. */
		block.classList.add( 'abr-effect-' + effect );
		block.style.setProperty( '--abr-duration', transitionDuration + 'ms' );

		var currentSlot = 0;  // index du slot visible (0 ou 1)
		var phraseIndex = 0;  // index de la phrase affichée
		var timer       = null;

		/* Le slot 0 affiche déjà la première phrase (via render.php). */
		slots[ 0 ].classList.add( 'abr-visible' );

		function rotate() {
			var nextPhraseIndex = ( phraseIndex + 1 ) % phrases.length;

			/* Fin de boucle ? */
			if ( ! loop && nextPhraseIndex === 0 ) return;

			var outSlot = slots[ currentSlot ];
			var inSlot  = slots[ 1 - currentSlot ];

			/* Préparer le slot entrant. */
			inSlot.textContent = phrases[ nextPhraseIndex ];

			/* Lancer les animations. */
			outSlot.classList.remove( 'abr-visible', 'abr-enter' );
			outSlot.classList.add( 'abr-exit' );

			inSlot.classList.remove( 'abr-exit' );
			inSlot.classList.add( 'abr-enter' );

			/* Après la transition, nettoyer. */
			setTimeout( function () {
				outSlot.classList.remove( 'abr-exit' );
				outSlot.textContent = '';

				inSlot.classList.remove( 'abr-enter' );
				inSlot.classList.add( 'abr-visible' );

				currentSlot = 1 - currentSlot;
				phraseIndex = nextPhraseIndex;

				/* Programmer la prochaine rotation. */
				timer = setTimeout( rotate, pauseBetween );
			}, transitionDuration );
		}

		/* ---- Démarrage avec Intersection Observer ---- */
		function start() {
			timer = setTimeout( function () {
				timer = setTimeout( rotate, pauseBetween );
			}, startDelay );
		}

		if ( 'IntersectionObserver' in window ) {
			var observer = new IntersectionObserver(
				function ( entries ) {
					entries.forEach( function ( entry ) {
						if ( entry.isIntersecting ) {
							start();
							observer.unobserve( entry.target );
						}
					} );
				},
				{ threshold: 0.1 }
			);
			observer.observe( block );
		} else {
			start();
		}
	}

	document.addEventListener( 'DOMContentLoaded', function () {
		var blocks = document.querySelectorAll( '.wp-block-studio-rotating-text' );
		blocks.forEach( initRotating );
	} );
} )();
