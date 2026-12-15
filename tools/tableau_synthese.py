"""Prépare docs/tableau-synthese-2027.xlsx à partir du tableau original (session 2026).

Modifie la valeur des cellules ; pour les lignes ajoutées, recopie le style des lignes déjà remplies du modèle. L'original reste intact.
Usage : python tools/tableau_synthese.py
Le résultat est « à vérifier » : l'ouvrir dans Excel avant de le déposer.
"""
from pathlib import Path
import shutil
from copy import copy
import openpyxl

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "_reference/ancien-site/assets/tableau_e5_kerem.xlsx"
DST = ROOT / "docs/tableau-synthese-2027.xlsx"

COLS = {"B1.1": "C", "B1.2": "D", "B1.3": "E", "B1.4": "F", "B1.5": "G", "B1.6": "H"}

# (ligne, intitulé et documents, période, compétences)
ROWS = {
    # Réalisations en cours de formation (lignes 9 à 18)
    9: ("Projet PARCUS – Atelier Projet 2 (AP2) – chef de projet\n"
        "Internalisation du SI d'une société de gestion de stationnement (83 postes prévus, maquette). "
        "Ma partie : serveur Ubuntu sécurisé, GLPI 10 intégré à l'AD en LDAPS, agent GLPI, RustDesk.\n"
        "Documents : dossier technique, schéma réseau, Gantt, budget, matrices de scoring.",
        "12/03/26\nau\n26/06/26", ["B1.1", "B1.2", "B1.4", "B1.5"]),
    10: ("Projet Aquafix – Atelier Projet 1 (AP1)\n"
         "Site vitrine d'une entreprise fictive (plombier-chauffagiste) réalisé from scratch : HTML, CSS, JavaScript, PHP 8, PHPMailer (SMTP).\n"
         "Documents : captures, extrait de code, dépôt Git.",
         "01/26\nau\n03/26", ["B1.3", "B1.4", "B1.5"]),
    11: ("Portfolio numérique E5\n"
         "Site statique généré à partir de données (Node.js), accessible, utilisable hors ligne.",
         "09/25\nau\n06/27", ["B1.3", "B1.6"]),
    12: ("Projet IFIDE – Atelier Projet 3 (AP3)\n"
         "Groupe de 3, responsable du site de Colmar. Infrastructure multisite : AD inter-sites, DHCP Failover, VPN IPsec pfSense, SMB chiffré, NTFS.",
         "09/26\nau\n../..", ["B1.1", "B1.2", "B1.4", "B1.5"]),
    13: ("Veille technologique et certifications\n"
         "IA appliquée à l'administration et à la sécurité des infrastructures. AI Literacy, Cisco Intro to Cybersecurity.",
         "09/25\nau\n06/27", ["B1.6"]),
    14: ("ABV Habitat – client de ma micro-entreprise Vizir (catégorie à valider)\n"
         "Site vitrine, Instagram, Google Workspace, Pennylane.",
         "../..\nau\n../..", ["B1.3", "B1.5"]),
    # Milieu professionnel, 1re année (lignes 20 à 26)
    20: ("Stage Netz Informatique – Support et réseau\n"
         "Support utilisateurs, switches et routeurs Cisco, sécurisation de serveurs, réseau segmenté d'un commerce client, diagnostic GRUB/UEFI.",
         "13/04/26\nau\n26/06/26", ["B1.1", "B1.2", "B1.5"]),
    21: ("Stage Netz Informatique – Application SAV\n"
         "Application de suivi des réparations (WordPress, Vercel), utilisée par des clients de Netz.",
         "13/04/26\nau\n26/06/26", ["B1.3"]),
    # Milieu professionnel, 2e année (lignes 28 à 34)
    28: ("Stage restaurant Côte à Côte (KEREM Y.)\n"
         "Infrastructure réseau segmentée : caisses et paiement, réseau interne, Wi-Fi clients isolé.",
         "21/12/26\nau\n../..", ["B1.1", "B1.2", "B1.4", "B1.5"]),
}


def main() -> None:
    DST.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(SRC, DST)
    wb = openpyxl.load_workbook(DST)
    ws = wb.active
    ws["G1"].value = "SESSION 2027"
    ws["A5"].value = "Adresse URL du portfolio : https://kremsshack.github.io/portfolio-e5/ (à confirmer)"
    # Les lignes vides du modèle n'ont pas le style des lignes remplies : on recopie le style
    # des cellules de la ligne 9 (même tableau) et la hauteur des lignes remplies (120).
    ref_height = ws.row_dimensions[9].height
    for row, (label, period, comps) in ROWS.items():
        for col in "ABCDEFGH":
            ref, cell = ws[f"{col}9"], ws[f"{col}{row}"]
            if ref.has_style:
                cell.font, cell.alignment, cell.border = copy(ref.font), copy(ref.alignment), copy(ref.border)
                cell.number_format = ref.number_format
        ws.row_dimensions[row].height = ref_height
        ws[f"A{row}"].value = label
        ws[f"B{row}"].value = period
        for code, col in COLS.items():
            ws[f"{col}{row}"].value = "X" if code in comps else None
    wb.save(DST)
    print(f"OK : {DST.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
