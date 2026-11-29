import type { Metadata } from 'next';
import Link from 'next/link';
import { PageLegale } from '@/components/ui/PageLegale';
import { adresseComplete, entreprise } from '@/content/entreprise';

export const metadata: Metadata = {
  title: 'Mentions légales',
  alternates: { canonical: '/mentions-legales' },
};

export default function MentionsLegales() {
  const e = entreprise;
  return (
    <PageLegale titre="Mentions légales" majLe="[DATE DE MISE EN LIGNE]">
      <section>
        <h2>Éditeur du site</h2>
        <p>
          <strong>{e.raisonSociale}</strong> (nom commercial : {e.nomCommercial}), {e.formeJuridique} au capital de {e.capitalSocial}.
          <br />
          Siège social : {adresseComplete()}.
          <br />
          {e.rcs} · SIRET {e.siret} · TVA intracommunautaire {e.tvaIntracom}.
          <br />
          Activité principale (NAF) : {e.codeNaf}.
          <br />
          Téléphone : {e.telephone} · E-mail : {e.email}
        </p>
        <p>Directeur de la publication : {e.directeurPublication}.</p>
      </section>

      <section>
        <h2>Assurance professionnelle</h2>
        <p>
          Assurance responsabilité civile décennale : [NOM DE L’ASSUREUR], contrat n° [NUMÉRO], couverture géographique [ZONE]. Ces informations
          doivent être fournies par l’entreprise ; aucune assurance n’est indiquée tant qu’elles ne sont pas renseignées.
        </p>
      </section>

      <section>
        <h2>Hébergement</h2>
        <p>
          {e.hebergeur.nom}
          <br />
          {e.hebergeur.adresse}
          <br />
          {e.hebergeur.contact}
        </p>
      </section>

      <section>
        <h2>Conception</h2>
        <p>Design, direction artistique et développement : [NOM DU CONCEPTEUR DU SITE].</p>
      </section>

      <section>
        <h2>Propriété intellectuelle</h2>
        <p>
          L’ensemble des contenus de ce site (textes, logo, images, scène 3D, mise en page) est protégé. Toute reproduction ou réutilisation
          sans autorisation écrite de {e.raisonSociale} est interdite.
        </p>
      </section>

      <section>
        <h2>Responsabilité</h2>
        <p>
          Les informations du site sont données à titre indicatif. Les estimations en ligne ne constituent pas un devis : seul un devis écrit
          et signé engage l’entreprise.
        </p>
      </section>

      <section>
        <h2>Données personnelles</h2>
        <p>
          Le traitement des données transmises via le formulaire de devis est décrit dans la{' '}
          <Link href="/politique-de-confidentialite">politique de confidentialité</Link>.
        </p>
      </section>
    </PageLegale>
  );
}
