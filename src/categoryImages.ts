const photos:Record<string,string>={
  'Daily Labour':'photo-1504307651254-35680f356dfd',
  'House Workers':'photo-1581578731548-c64695cc6952',
  Electricians:'photo-1621905251918-48416bd8575a',
  Plumbers:'photo-1607472586893-edb57bdc0e39',
  'Hotel and Restaurant Staff':'photo-1414235077428-338989a2e8c0',
  'Sales and Shop Staff':'photo-1441986300917-64674bd600d8',
  Beauticians:'photo-1522335789203-aabd1fc54bc9',
  'Tuition Teachers':'photo-1509062522246-3755977927d7',
  Drivers:'photo-1449965408869-eaa3f722e40d',
  'Information Technology':'photo-1498050108023-c5249f4df085',
  'Other Services':'photo-1581092918056-0c4c3acd3789',
};

export const categoryImage=(category:string,width=960)=>`https://images.unsplash.com/${photos[category]||photos['Other Services']}?auto=format&fit=crop&w=${width}&q=80`;
