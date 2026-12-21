// A géppark. Az adatok az eredeti weboldalról származnak; részletesen csak a
// Géppark részben jelennek meg (az árajánlat 5. fejezet 10. pontja szerint).

export const machines = [
  {
    id: 'darus-billencs',
    picto: 'darus',
    name: 'Darus-billencs teherautó',
    role: 'Fuvarozás és rakodás',
    weight: '17 t',
    weightLabel: 'tonnás jármű',
    payload: 'max. 7 t rakomány',
  },
  {
    id: 'billencs-kisteherauto',
    picto: 'billencs',
    name: 'Billencs kisteherautó',
    role: 'Kisebb fuvarokhoz',
    weight: '3,5 t',
    weightLabel: 'tonnás jármű',
    payload: 'max. 1,5 t rakomány',
  },
  {
    id: 'bobcat-753',
    picto: 'rakodo',
    name: 'Bobcat 753 rakodógép',
    role: 'Rakodás és tereprendezés',
    weight: '2,5 t',
    weightLabel: 'tonnás rakodógép',
  },
  {
    id: 'kubota-kx101',
    picto: 'kotro',
    name: 'Kubota KX101-3 minikotró',
    role: 'Gépi földmunka',
    weight: '3,5 t',
    weightLabel: 'tonnás minikotró',
  },
  {
    id: 'kubota-kx36',
    picto: 'kotro',
    name: 'Kubota KX36-3 minikotró',
    role: 'Földmunka szűkebb helyeken',
    weight: '1,5 t',
    weightLabel: 'tonnás minikotró',
  },
];

export const machineById = (id) => machines.find((m) => m.id === id);
