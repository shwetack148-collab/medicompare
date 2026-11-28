// DEMO DATA: all doctors below are fictional. Not real, not verified.
const d=(id,name,sp,q,exp,fee,clinic,city,rating,days)=>({id,name,sp,q,exp,fee,clinic,city,rating,days,demo:true,verified:false,langs:['English','Hindi'],photo:`https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}`})
export const DOCTORS=[
d('1','Dr. Asha Verma (Sample)','Cardiology','MBBS, MD',14,900,'Demo Heart Clinic','Bengaluru',4.7,'Mon-Fri 10:00-16:00'),
d('2','Dr. Rohan Iyer (Sample)','Dermatology','MBBS, MD',8,600,'Demo Skin Care','Chennai',4.4,'Mon-Sat 11:00-17:00'),
d('3','Dr. Neha Kapoor (Sample)','Pediatrics','MBBS, DCH',11,500,'Demo Kids Clinic','Delhi',4.8,'Tue-Sun 09:00-14:00'),
d('4','Dr. Imran Sheikh (Sample)','Orthopedics','MBBS, MS',20,1200,'Demo Bone Centre','Mumbai',4.6,'Mon-Fri 12:00-18:00'),
d('5','Dr. Priya Nair (Sample)','Gynecology','MBBS, DGO',16,800,'Demo Women Care','Hyderabad',4.5,'Mon-Sat 10:00-15:00'),
d('6','Dr. Karthik Rao (Sample)','Neurology','MBBS, DM',12,1000,'Demo Neuro Clinic','Bengaluru',4.3,'Mon-Thu 14:00-19:00')]
export const SPECIALITIES=['Internal Medicine','General Physician','Cardiology','Dermatology','Pediatrics','Orthopedics','Gynecology','Neurology','General Medicine','ENT']
export const CITIES=['Bengaluru','Chennai','Delhi','Mumbai','Hyderabad','Pune','Kolkata','Ahmedabad']
export const STATES=['Karnataka','Tamil Nadu','Delhi','Maharashtra','Telangana','West Bengal','Gujarat','Kerala','Uttar Pradesh']
export const SLOTS=['10:00','11:00','12:00','14:00','15:00','16:00']

// REAL listings: every field below comes from the public source page. null = not confirmed => shown as "Not available".
// No photos (no permission), no fees (none published), no ratings/reviews (not copied from third parties).
export const REAL_DOCTORS=[
{id:'r1',name:'Dr. Ramya V Raghavan',sp:'Internal Medicine',
 q:'MBBS (Stanley Medical College, 1999); MD Internal Medicine (Madras Medical College, 2003); DNB Internal Medicine (2004); Fellowship in Diabetology',
 qs:'MBBS, MD, DNB, Fellowship in Diabetology',exp:null,fee:null,rating:null,
 clinic:'Sri Raghava Medical Clinic',address:'CKR Complex, First Floor, Beside Nitesh Flushing Meadows, Seegehalli Main Road, Bengaluru, Karnataka 560067',city:'Bengaluru',
 days:null,langs:null,interests:'Diabetes, thyroid, infectious disease and hypertension',
 source:'https://sriraghavaclinic.com/',demo:false,verified:false},
{id:'r2',name:'Dr. Manjunath U',sp:'General Physician',
 q:'MBBS; MD General Medicine; Diploma in Emergency Medicine (Liverpool, UK); CCEBDM (Certificate Course in Evidence-Based Diabetes Management)',
 qs:'MBBS, MD, DEM, CCEBDM',exp:14,fee:null,rating:null,
 clinic:'Currex Hospital',address:'No 55, 56, Seegehalli Main Rd, Bhoo Samartha Layout, Seegehalli, KS Halli, Bengaluru, Karnataka 560049',city:'Bengaluru',
 days:'Monday–Saturday (Sunday closed), as stated by the hospital',langs:['Kannada','English','Hindi','Telugu','Tamil'],interests:'Diabetes, chronic disease, infectious disease, emergency medicine',
 source:'https://currexhospital.com/dr-manjunath/',demo:false,verified:false}]
export const ALL=[...REAL_DOCTORS,...DOCTORS]
export const LISTING_LABEL='Independent directory listing — not affiliated with or endorsed by MediCompare.'
