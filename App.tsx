import {useState} from'react'
import { StyleSheet,FlatList , Text, View ,TextInput,Pressable} from 'react-native';


type categorie = 'cours' | 'transport' | 'vie';
type Depense = {
  id: number;
  libelle: string;
  montant: number;
  categorie: categorie;
  validee: boolean;
};
export default function App() {
  const [depenses, setDepenses] = useState<Depense[]>([
  {id:1, libelle:'cahier',montant:35,categorie:'cours',validee:true,},
  {id:2,libelle:'transport',montant:20,categorie:'transport',validee:false},
  {id:3,libelle:'livre',montant:120,categorie:'cours',validee:true},
  {id:4,libelle:'cafe',montant:15,categorie:'vie',validee:false}
]);
const [libelle,setlibelle]=useState('');
const [montant,setMontant]=useState('');
const [idModification, setIdModification] = useState<number | null>(null);
const [categorie,setcategorie]=useState<categorie>('cours');
const [filtre, setfiltre] = useState('toutes');
function ajouterDepense(){
  const libellePropre = libelle.trim();

  const montantNombre =Number(montant.replace(',','.'));
  if(libellePropre===''){
    return;
  }
if (montant.trim() ===''|| montantNombre<= 0||  !Number.isFinite(montantNombre)){
  return;
}
const parties = montant.replace(',','.').split('.');
if(
  parties.length>2  || (parties.length === 2&& parties[1].length >2)
){return;}
setDepenses((avant)=>{
  const nouvelId = avant.reduce((max,t)=>Math.max(max,t.id),0)+1;
  const nouvelleDepense:Depense ={
    id:nouvelId,
    libelle:libellePropre,
    montant:montantNombre,
    categorie:categorie,
    validee: false,
  };
  return [...avant,nouvelleDepense];
});
setlibelle('');
setMontant('');
setcategorie('cours');
}
const nombreDepenses = depenses.length;
const totalDepenses = depenses.reduce(
  (total,d)=>total +d.montant,0
);
const totalValide = depenses.reduce(
  (total,d)=>total +(d.validee ? d.montant:0),0
);
const totalEnAttente = depenses.reduce(
  (total,d)=> total +(!d.validee ? d.montant : 0),0
);
const budgetRestant = 200 - totalDepenses;
function changerstatut(id:number) {
  setDepenses((avant)=> avant.map((d)=>
  d.id === id?{...d,validee:!d.validee}:d));
}

function supprimerDepense(id: number) {
  setDepenses((avant) =>
    avant.filter((item) => item.id !== id)
  );
}

function modifierDepense(item: Depense) {
  setIdModification(item.id);
  setlibelle(item.libelle);
  setMontant(String(item.montant));
  setcategorie(item.categorie);
}


function enregistreModification() {
  const montantNombre = Number(montant.replace(',', '.'));
   if (
    montant.trim() === '' ||
    !Number.isFinite(montantNombre) ||
    montantNombre <= 0
  ) {
    return;
  }
  if (libelle.trim() === '') {
  return;
}
const parties = montant.replace(',', '.').split('.');

if (parties.length > 2 || (parties.length === 2 && parties[1].length > 2)) {
  return;
}

  setDepenses((avant)=>
  avant.map((item)=>
  item.id === idModification ?{
    ...item,libelle:libelle,
    montant: montantNombre,
    categorie:categorie,
  } :item));
  setIdModification(null);
setlibelle('');
setMontant('');
setcategorie('cours');
}

function annulerModification(){
  setIdModification(null);
  setlibelle('');
  setMontant('');
  setcategorie('cours')
}
const depensesAffichees = filtre === 'Toutes'
  ? depenses
  : depenses.filter((item) => !item.validee);

return (
  <View style={styles.page}> 
  <Text style={styles.titre}>CampusBudget</Text>
  <Text style ={styles.sousTitre}>Suivi des depenses etudiantes</Text>
  <View style={styles.carte}>
    <Text style={styles.titreSection}> Ajouter une depenses</Text>

    <TextInput style={styles.champ}
    placeholder='libelle'
    value={libelle}
    onChangeText={setlibelle}/>
    <TextInput style={styles.champ}
    placeholder='Montant'
    value={montant}
    onChangeText={setMontant}
    keyboardType="numeric"/>

    <View style= {styles.actions}>
    <Pressable style={styles.boutonClair}
     onPress ={()=>setcategorie('cours')}>
      <Text style={styles.texteClair}>Cours</Text>
      </Pressable>
    <Pressable style={styles.boutonClair} onPress={() => setcategorie('transport')}>
  <Text style={styles.texteClair}>Transport</Text>
</Pressable>

<Pressable style={styles.boutonClair} onPress={()=>setcategorie('vie')}>
  <Text style={ styles.texteClair}>vie</Text></Pressable>
  </View>
    
   {idModification === null?(
    <Pressable style={styles.bouton} onPress={ajouterDepense}>
      <Text style={styles.texteBouton} >Ajouter</Text>
    </Pressable> ):(
      <Pressable style={styles.bouton} onPress={enregistreModification}>
        <Text style={styles.texteBouton}>Enregistrer</Text>
      </Pressable>
    )}</View>
<View style={styles.carte}>
<Text style={styles.titreSection}>Statistiques</Text>
<Text style={styles.stat}>Nombre de depenses:{nombreDepenses}</Text>
<Text style={styles.stat}> Total:{totalDepenses}MAD </Text>
<Text style={styles.stat}> Total valide:{totalValide}MAD</Text>
<Text style={styles.stat}>En attente:{totalEnAttente}</Text>
    {budgetRestant < 0?(<Text style={styles.erreur}> Budget depasse de{Math.abs(budgetRestant)}MAD</Text>
    ):(<Text style={styles.budget}>Budget restant :{budgetRestant}MAD</Text>)}

</View>
<View style={styles.actions}>
<Pressable style={styles.boutonClair} onPress={() => setfiltre('toutes')}>
  <Text style={styles.texteCarte}>Toutes</Text>
</Pressable>

<Pressable style={styles.boutonClair} onPress={() => setfiltre('En attente')}>
  <Text style={styles.texteClair}>En attente</Text>
</Pressable>
</View>
    <FlatList
  data={depensesAffichees}
  keyExtractor={(item) => item.id.toString()}
  renderItem={({ item }) => (
    <View style={styles.carte}>
      <Text style={styles.texteCarte}>{item.libelle} - {item.montant} MAD</Text>


<Text style={styles.stat}>Catégorie : {item.categorie}</Text>
<Text style={item.validee ? styles.validee : styles.attente}>
            {item.validee ? 'Validée' : 'En attente'}</Text>
            <View style={styles.actions}>
      <Pressable style={styles.boutonClair} onPress={() => changerstatut(item.id)}>
        <Text style= {styles.texteClair}>{item.validee ? 'Remettre en attente' : 'Valider'}</Text>
      </Pressable>

      <Pressable style={styles.boutonSupprimer} onPress={() => supprimerDepense(item.id)}>
        <Text style={styles.texteSupprimer}>Supprimer</Text>
      </Pressable>

      <Pressable style={styles.boutonClair} onPress={() => modifierDepense(item)}>
        <Text style={styles.texteClair}>Modifier</Text>
      </Pressable>
    </View>
    </View>
  )}
 ListEmptyComponent={
  <Text style={styles.stat}>Aucune depense a afficher</Text>
 }/>
  
    {idModification !== null && (
  <Pressable style={styles.boutonClair} onPress={annulerModification}>
    <Text style={styles.texteClair}>Annuler</Text>
  </Pressable>
)}


</View>);}
const styles = StyleSheet.create({

  page: {
    flex: 1,
    backgroundColor: '#F2F7FD',
    paddingTop: 45,paddingHorizontal :18,
  },
  titre:{fontSize:27, fontWeight:'700',color:'#00235c',textAlign:'center',},
  sousTitre:{fontSize:15,color:'#58708f',textAlign:'center',marginBottom:18,},
  carte:{backgroundColor:'white',borderRadius:11,padding:14,marginBottom:12,borderWidth:1,borderColor:'#DAE6F5',},
  titreSection: {fontSize: 19, fontWeight: '700',color: '#00235C', marginBottom: 12,
  },
   champ: { borderWidth: 1,borderColor: '#B8CEE8',borderRadius: 9,backgroundColor: 'white',
    paddingHorizontal: 13,paddingVertical: 12,fontSize: 16,marginBottom: 10,
  },
   actions: {flexDirection: 'row',flexWrap: 'wrap',marginBottom: 10,
  },
 bouton: {backgroundColor: '#003796',borderRadius: 9, paddingVertical: 12,
    alignItems: 'center', marginBottom: 10,
  },
  texteBouton: {color: 'white',fontSize: 16,fontWeight: '700',
  },
  boutonClair: {backgroundColor: '#E7F0FF',borderRadius: 7,paddingHorizontal: 11, paddingVertical: 8,
    marginRight: 8,marginBottom: 8,
  },
   texteClair: {color: '#003796',fontWeight: '600',
  },
 texteCarte: { fontSize: 17, color: '#00235C',fontWeight: '700',marginBottom: 8,
  },
   stat: {fontSize: 15,color: '#405675',marginBottom: 7,
  },
    validee: { color: '#167049',fontWeight: '700', marginBottom: 10,
  },
    attente: {color: '#995B19',fontWeight: '700',marginBottom: 10,
  },
 boutonSupprimer: {backgroundColor: '#FCE8E8',borderRadius: 7,
    paddingHorizontal: 11,paddingVertical: 8,marginBottom: 8,
  },
  texteSupprimer: { color: '#B42318',fontWeight: '600',
  },
   budget: {color: '#167049',fontWeight: '700',
  },
  erreur: {color: '#B42318',fontWeight: '700',
  },

});