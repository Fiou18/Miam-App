const catalogue = [
  {
    "id": "curry",
    "nom": "Curry de pois chiches au coco",
    "minutes": 25,
    "portions": 2,
    "ingredients": [
      {
        "nom": "pois chiches cuits",
        "quantite": 300,
        "unite": "g"
      },
      {
        "nom": "lait de coco",
        "quantite": 200,
        "unite": "ml"
      },
      {
        "nom": "riz",
        "quantite": 140,
        "unite": "g"
      },
      {
        "nom": "épinards",
        "quantite": 150,
        "unite": "g"
      },
      {
        "nom": "curry",
        "quantite": 5,
        "unite": "g"
      }
    ],
    "etapes": [
      "Cuire le riz selon le paquet.",
      "Chauffer le curry dans le lait de coco et ajouter les pois chiches égouttés. Laisser mijoter 10 min.",
      "Ajouter les épinards lavés, cuire encore 4 min et servir sur le riz."
    ]
  },
  {
    "id": "pasta",
    "nom": "Penne à la bolognaise de lentilles",
    "minutes": 30,
    "portions": 2,
    "ingredients": [
      {
        "nom": "penne sans œufs",
        "quantite": 180,
        "unite": "g"
      },
      {
        "nom": "lentilles cuites",
        "quantite": 200,
        "unite": "g"
      },
      {
        "nom": "tomates concassées",
        "quantite": 300,
        "unite": "g"
      },
      {
        "nom": "oignon",
        "quantite": 1,
        "unite": "pièce"
      },
      {
        "nom": "huile d’olive",
        "quantite": 10,
        "unite": "ml"
      }
    ],
    "etapes": [
      "Émincer et faire dorer l’oignon dans l’huile pendant 5 min.",
      "Ajouter les tomates et les lentilles égouttées. Laisser réduire 15 min.",
      "Cuire les pâtes selon le paquet, égoutter et mélanger à la sauce."
    ]
  },
  {
    "id": "tofu",
    "nom": "Riz sauté au tofu doré",
    "minutes": 30,
    "portions": 2,
    "ingredients": [
      {
        "nom": "riz",
        "quantite": 140,
        "unite": "g"
      },
      {
        "nom": "tofu ferme",
        "quantite": 220,
        "unite": "g"
      },
      {
        "nom": "carottes",
        "quantite": 180,
        "unite": "g"
      },
      {
        "nom": "sauce soja",
        "quantite": 20,
        "unite": "ml"
      },
      {
        "nom": "huile d’olive",
        "quantite": 10,
        "unite": "ml"
      }
    ],
    "etapes": [
      "Rince le riz et cuis-le selon les indications du paquet. Pendant la cuisson, prépare le tofu et les carottes. Dès que le riz est cuit, étale-le sur une grande assiette pour laisser la vapeur s’échapper.",
      "Égoutte le tofu ferme et enveloppe-le dans un torchon propre. Presse doucement avec les paumes, puis coupe-le en dés de 2 cm. Râpe les carottes avec la grosse grille.",
      "Chauffe l’huile à feu moyen-vif dans une grande poêle. Dispose les dés en une seule couche. Laisse-les dorer 2 à 3 min sans les remuer, puis retourne-les. Compte 6 à 8 min au total. Réserve sur une assiette.",
      "Dans la même poêle, fais revenir les carottes 3 min. Ajoute le riz en séparant les grains avec la spatule et fais sauter 2 min.",
      "Verse la sauce soja sur le riz et remue jusqu’à ce qu’elle soit absorbée. Remets le tofu dans la poêle juste le temps de le réchauffer. Sers aussitôt."
    ],
    "guide": {
      "niveau": "Débutant",
      "inspiration": "Asie de l’Est",
      "description": "Des dés dorés sur les bords, tendres à cœur, avec du riz sauté et des carottes encore légèrement croquantes.",
      "objectif": "Faire dorer le tofu sans qu’il accroche",
      "conseils": [
        "Si le riz forme des paquets humides, sépare-les à la fourchette sur l’assiette. Les grains se détacheront mieux dans la poêle.",
        "La surface doit être mate. Si tu vois encore des gouttes, tamponne les dés. L’eau qui s’évapore retarde la coloration.",
        "Soulève un seul dé avec la spatule. S’il résiste, attends encore 30 secondes. S’il se détache et que sa face est dorée, retourne les autres. Si les dés se touchent, cuis-les en deux fois.",
        "Le fond de la poêle doit grésiller. Si du liquide s’accumule, laisse-le s’évaporer avant d’ajouter le riz.",
        "En versant la sauce sur le riz, tu préserves la croûte du tofu. Pour un contraste plus marqué, dépose les dés directement sur chaque bol."
      ],
      "variante": "Pour des bords plus irréguliers et croustillants, déchire le tofu à la main en bouchées de taille similaire au lieu de le couper en dés."
    }
  },
  {
    "id": "soupe",
    "nom": "Velouté de carottes au curry",
    "minutes": 30,
    "portions": 2,
    "ingredients": [
      {
        "nom": "carottes",
        "quantite": 450,
        "unite": "g"
      },
      {
        "nom": "lait de coco",
        "quantite": 200,
        "unite": "ml"
      },
      {
        "nom": "curry",
        "quantite": 5,
        "unite": "g"
      },
      {
        "nom": "pois chiches cuits",
        "quantite": 200,
        "unite": "g"
      }
    ],
    "etapes": [
      "Couper les carottes en rondelles fines. Couvrir avec 350 ml d’eau et ajouter le curry.",
      "Cuire 20 min à couvert puis ajouter les pois chiches égouttés et le lait de coco.",
      "Réchauffer 5 min et mixer hors du feu."
    ]
  },
  {
    "id": "chili",
    "nom": "Chili aux haricots rouges",
    "minutes": 30,
    "portions": 2,
    "ingredients": [
      {
        "nom": "haricots rouges cuits",
        "quantite": 300,
        "unite": "g"
      },
      {
        "nom": "tomates concassées",
        "quantite": 300,
        "unite": "g"
      },
      {
        "nom": "oignon",
        "quantite": 1,
        "unite": "pièce"
      },
      {
        "nom": "riz",
        "quantite": 120,
        "unite": "g"
      },
      {
        "nom": "cumin",
        "quantite": 5,
        "unite": "g"
      },
      {
        "nom": "huile d’olive",
        "quantite": 10,
        "unite": "ml"
      }
    ],
    "etapes": [
      "Cuire le riz selon le paquet.",
      "Faire fondre l’oignon émincé dans l’huile. Ajouter le cumin et remuer 30 secondes.",
      "Ajouter les haricots égouttés et les tomates. Mijoter 15 min et servir avec le riz."
    ]
  },
  {
    "id": "salade",
    "nom": "Lentilles tièdes au citron",
    "minutes": 15,
    "portions": 2,
    "ingredients": [
      {
        "nom": "lentilles cuites",
        "quantite": 300,
        "unite": "g"
      },
      {
        "nom": "carottes",
        "quantite": 150,
        "unite": "g"
      },
      {
        "nom": "épinards",
        "quantite": 100,
        "unite": "g"
      },
      {
        "nom": "citron",
        "quantite": 1,
        "unite": "pièce"
      },
      {
        "nom": "huile d’olive",
        "quantite": 20,
        "unite": "ml"
      }
    ],
    "etapes": [
      "Laver les épinards et râper les carottes.",
      "Réchauffer les lentilles avec un filet d’eau pendant 5 min et égoutter.",
      "Fouetter le jus du citron avec l’huile puis mélanger tous les ingrédients."
    ]
  },
  {
    "id": "poelee",
    "nom": "Poêlée de tofu aux épinards",
    "minutes": 20,
    "portions": 2,
    "ingredients": [
      {
        "nom": "tofu ferme",
        "quantite": 250,
        "unite": "g"
      },
      {
        "nom": "épinards",
        "quantite": 250,
        "unite": "g"
      },
      {
        "nom": "oignon",
        "quantite": 1,
        "unite": "pièce"
      },
      {
        "nom": "huile d’olive",
        "quantite": 10,
        "unite": "ml"
      },
      {
        "nom": "sauce soja",
        "quantite": 15,
        "unite": "ml"
      }
    ],
    "etapes": [
      "Faire revenir l’oignon émincé dans l’huile 5 min.",
      "Émietter le tofu et le faire dorer 6 min.",
      "Ajouter les épinards lavés et la sauce soja. Faire sauter encore 4 min."
    ]
  }
]
