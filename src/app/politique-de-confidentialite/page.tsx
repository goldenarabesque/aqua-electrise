import type { Metadata } from 'next';
import { PageLegale } from '@/components/ui/PageLegale';
import { adresseComplete, entreprise } from '@/content/entreprise';

export const metadata: Metadata = {
  title: 'Politique de confidentialité',
  alternates: { canonical: '/politique-de-confidentialite' },
};

export default function PolitiqueConfidentialite() {
  const e = entreprise;
  return (
    <PageLegale titre="Politique de confidentialité" majLe="[DATE DE MISE EN LIGNE]">
      <section>
        <h2>Responsable du traitement</h2>
        <p>
          {e.raisonSociale}, {adresseComplete()}. Contact pour toute question sur vos données : {e.email}.
        </p>
      </section>

      <section>
        <h2>Données collectées</h2>
        <p>Uniquement celles que vous saisissez dans le formulaire de demande de devis :</p>
        <ul>
          <li>nom, téléphone et, si vous le souhaitez, adresse e-mail ;</li>
          <li>code postal et ville du chantier, surface éventuelle ;</li>
          <li>description des travaux, photos et documents que vous ajoutez.</li>
        </ul>
        <p>Le simulateur d’estimation fonctionne entièrement dans votre navigateur : ses réponses ne nous sont pas envoyées.</p>
      </section>

      <section>
        <h2>Avis clients</h2>
        <p>
          Le site ne recueille pas d’avis. Les boutons « Avis Google » vous emmènent sur Google : les avis que vous y déposez sont régis
          par les règles et la politique de confidentialité de Google.
        </p>
      </section>

      <section>
        <h2>Finalité et base légale</h2>
        <p>
          Ces données servent à répondre à votre demande, à vous recontacter et à établir un devis. Base légale : mesures précontractuelles
          prises à votre demande (article 6.1.b du RGPD).
        </p>
      </section>

      <section>
        <h2>Destinataires</h2>
        <p>
          Les données sont destinées à {e.nomCommercial} uniquement. Elles transitent par des prestataires techniques qui agissent pour notre
          compte : l’hébergeur du site ({e.hebergeur.nom}) et la messagerie Gmail (Google), qui transmet les demandes à l’entreprise.
          Ces prestataires étant établis aux États-Unis, les transferts de données hors de l’Union européenne sont encadrés par les
          garanties prévues par le RGPD (notamment les clauses contractuelles types de la Commission européenne). Les données ne sont
          jamais vendues ni utilisées à des fins publicitaires.
        </p>
      </section>

      <section>
        <h2>Durée de conservation</h2>
        <p>
          Demandes sans suite : 3 ans à compter du dernier contact. Si un devis est accepté, les données liées au chantier sont conservées le
          temps de la relation, puis selon les obligations légales (comptables notamment).
        </p>
      </section>

      <section>
        <h2>Vos droits</h2>
        <p>
          Vous pouvez demander l’accès, la rectification, l’effacement, la limitation ou la portabilité de vos données, et vous opposer à leur
          traitement, en écrivant à {e.email}. Vous pouvez aussi introduire une réclamation auprès de la CNIL (
          <a href="https://www.cnil.fr" rel="noopener noreferrer" target="_blank">
            cnil.fr
          </a>
          ).
        </p>
      </section>

      <section>
        <h2>Cookies et mesure d’audience</h2>
        <p>
          Ce site ne dépose aucun cookie publicitaire ni de mesure d’audience. Les polices de caractères sont hébergées sur le site lui-même :
          aucune donnée n’est envoyée à un service tiers pendant votre visite. Si vous choisissez un thème (clair ou sombre), ce choix est
          seulement mémorisé dans votre navigateur (stockage local) pour vos prochaines visites : il ne nous est jamais transmis. Si un outil de mesure d’audience est ajouté plus tard, cette
          page et le recueil de votre consentement seront mis à jour.
        </p>
      </section>

      <section>
        <h2>Sécurité</h2>
        <p>
          Le site est servi en HTTPS. Les pièces jointes sont vérifiées (type réel, taille) avant d’être transmises, et l’accès aux demandes
          est réservé à l’entreprise.
        </p>
      </section>
    </PageLegale>
  );
}
