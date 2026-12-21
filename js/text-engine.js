(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.TextEngine = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const sec = ["193", "225", "192", "224", "194", "226", "461", "462", "258", "259", "195", "227", "7842", "7843", "7840", "7841", "196", "228", "197", "229", "256", "257", "260", "261", "7844", "7845", "7846", "7847", "7850", "7851", "7848", "7849", "7852", "7853", "7854", "7855", "7856", "7857", "7860", "7861", "7858", "7859", "7862", "7863", "506", "507", "262", "263", "264", "265", "268", "269", "266", "267", "199", "231", "270", "271", "272", "273", "201", "233", "200", "232", "202", "234", "282", "283", "276", "277", "7868", "7869", "7866", "7867", "278", "279", "203", "235", "274", "275", "280", "281", "7870", "7871", "7872", "7873", "7876", "7877", "7874", "7875", "7864", "7865", "7878", "7879", "286", "287", "284", "285", "288", "289", "290", "291", "292", "293", "294", "295", "205", "237", "204", "236", "300", "301", "206", "238", "463", "464", "207", "239", "296", "297", "302", "303", "298", "299", "7880", "7881", "7882", "7883", "308", "309", "310", "311", "313", "314", "317", "318", "315", "316", "321", "322", "319", "320", "323", "324", "327", "328", "209", "241", "325", "326", "211", "243", "210", "242", "334", "335", "212", "244", "7888", "7889", "7890", "7891", "7894", "7895", "7892", "7893", "465", "466", "214", "246", "336", "337", "213", "245", "216", "248", "510", "511", "332", "333", "7886", "7887", "416", "417", "7898", "7899", "7900", "7901", "7904", "7905", "7902", "7903", "7906", "7907", "7884", "7885", "7896", "7897", "7764", "7765", "7766", "7767", "340", "341", "344", "345", "342", "343", "346", "347", "348", "349", "352", "353", "350", "351", "356", "357", "354", "355", "358", "359", "218", "250", "217", "249", "364", "365", "219", "251", "467", "468", "366", "367", "220", "252", "471", "472", "475", "476", "473", "474", "469", "470", "368", "369", "360", "361", "370", "371", "362", "363", "7910", "7911", "431", "432", "7912", "7913", "7914", "7915", "7918", "7919", "7916", "7917", "7920", "7921", "7908", "7909", "7810", "7811", "7808", "7809", "372", "373", "7812", "7813", "221", "253", "7922", "7923", "374", "375", "376", "255", "7928", "7929", "7926", "7927", "7924", "7925", "377", "378", "381", "382", "379", "380", "208"];
  const rep = ["A", "a", "A", "a", "A", "a", "A", "a", "A", "a", "A", "a", "A", "a", "A", "a", "A", "a", "A", "a", "A", "a", "A", "a", "A", "a", "A", "a", "A", "a", "A", "a", "A", "a", "A", "a", "A", "a", "A", "a", "A", "a", "A", "a", "A", "a", "C", "c", "C", "c", "C", "c", "C", "c", "C", "c", "D", "d", "D", "d", "E", "e", "E", "e", "E", "e", "E", "e", "E", "e", "E", "e", "E", "e", "E", "e", "E", "e", "E", "e", "E", "e", "E", "e", "E", "e", "E", "e", "E", "e", "E", "e", "E", "e", "G", "g", "G", "g", "G", "g", "G", "g", "H", "h", "H", "h", "I", "i", "I", "i", "I", "i", "I", "i", "I", "i", "I", "i", "I", "i", "I", "i", "I", "i", "I", "i", "I", "i", "J", "j", "K", "k", "L", "l", "L", "l", "L", "l", "L", "l", "L", "l", "N", "n", "N", "n", "N", "n", "N", "n", "O", "o", "O", "o", "O", "o", "O", "o", "O", "o", "O", "o", "O", "o", "O", "o", "O", "o", "O", "o", "O", "o", "O", "o", "O", "o", "O", "o", "O", "o", "O", "o", "O", "o", "O", "o", "O", "o", "O", "o", "O", "o", "O", "o", "O", "o", "O", "o", "P", "p", "P", "p", "R", "r", "R", "r", "R", "r", "S", "s", "S", "s", "S", "s", "S", "s", "T", "t", "T", "t", "T", "t", "U", "u", "U", "u", "U", "u", "U", "u", "U", "u", "U", "u", "U", "u", "U", "u", "U", "u", "U", "u", "U", "u", "U", "u", "U", "u", "U", "u", "U", "u", "U", "u", "U", "u", "U", "u", "U", "u", "U", "u", "U", "u", "U", "u", "U", "u", "W", "w", "W", "w", "W", "w", "W", "w", "Y", "y", "Y", "y", "Y", "y", "Y", "y", "Y", "y", "Y", "y", "Y", "y", "Z", "z", "Z", "z", "Z", "z", "D"];
  const wordlist = "aaron;abandon;abide;abilities;ability;able;abnormal;aboard;about;above;absence;absent;absolute;absolutely;absorb;abstract;abundant;academic;academy;accelerate;accept;acceptable;acceptance;accepted;access;accesses;accident;accompanied;accompany;accomplish;accord;accordance;according;accordingly;account;accumulate;accuracy;accurate;accurately;accuse;accused;accustom;achieve;achievement;acid;acknowledge;acknowledged;acquire;acquired;acres;across;act;acted;acting;action;actions;activate;active;actively;activities;activity;actor;actors;actress;actual;actually;adam;adams;adapt;add;adding;addition;additional;address;adequate;adhere;adjacent;adjective;adjust;adjusted;administer;administration;administrative;administrator;admire;admission;admit;admitted;admitting;adolescent;adopt;adopted;adoption;adult;adults;advance;advanced;advancement;advantage;adventure;adverse;advertise;advertisement;advertisers;advertising;advice;advise;advised;advisory;advocate;aesthetic;affair;affairs;affect;affecting;affiliate;affluence;afford;afraid;africa;african;after;afternoon;again;against;age;agencies;agency;agenda;agent;aggregate;aggression;agitate;ago;agree;agreed;agreement;agricultural;agriculture;ah;ahead;aid;aim;aimed;ain;air;airplane;airplanes;airport;alan;alarm;alarming;alaska;albert;alcohol;ale;alert;alexander;alice;alienation;alight;align;alignment;alike;alive;all;allege;alliance;allied;allies;allocate;allotment;allow;allowance;allowances;allowed;allowing;allows;allude;ally;almost;alone;along;aloud;alphabet;already;also;altered;alternative;although;altogether;always;am;amanda;amateur;amaze;amazing;amber;ambiguity;ambiguous;ambition;ambitious;amendment;america;american;americans;amid;among;amongst;amorphous;amount;amounts;amuse;amusement;amy;an;analogy;analyse;analysis;analytical;analyze;ancient;and;andrea;andrew;angela;angeles;angle;angles;angry;angular;animal;animals;animated;ankle;ann;anna;anniversary;announce;announced;announcement;annoy;annoyance;annual;annul;anomaly;anonymous;another;answer;answered;answers;ant;anthony;anti;anticipate;anticipated;anticipation;ants;anxiety;anxious;any;anybody;anyhow;anymore;anyone;anyplace;anything;anytime;anyways;anywhere;apart;apartment;apologise;apologize;apology;apparatus;apparent;apparently;appeal;appealing;appeals;appear;appearance;appearances;appeared;appears;append;appendix;applaud;applause;apple;apples;application;applied;apply;applying;appoint;appointment;appraise;appreciate;appreciation;approach;approached;appropriate;approval;approve;approximate;approximately;april;arbitrary;arbitrate;arbitration;arch;architect;are;area;areas;aren;arent;argentina;argue;arguing;argument;arise;aristocrat;arithmetic;arive;arizona;arkansas;arm;arms;army;around;arouse;arrange;arranged;arrangement;arrest;arrested;arrival;arrive;arrived;arrow;arrows;art;arthur;article;articles;artificial;artist;artistic;artists;as;ascent;ascertain;ascribe;ashamed;ashley;asia;aside;ask;asked;asking;asleep;aspect;aspects;aspiration;ass;assemble;assembled;assembly;assent;assertive;assess;assessment;assessors;assign;assigned;assignment;assignments;assimilate;assist;assistance;assistant;associate;associated;association;associations;assume;assumed;assumption;assumptions;assure;assured;astonish;astronomy;at;ate;atlantic;atmosphere;atom;atomic;atoms;attach;attached;attack;attain;attempt;attempted;attempting;attempts;attend;attention;attentive;attitude;attorney;attract;attraction;attractive;attribute;attributes;audible;audience;audio;audited;august;aunt;austin;australia;authentic;author;authorities;authority;authorize;authorized;authors;auto;automatic;automatically;automobile;automobiles;autumn;avail;availability;avenue;average;averse;avoid;avoidance;avoided;awake;award;awards;aware;awareness;away;awe;awfully;awkward;awkwardly;awoke;awoken;axe;axis;babies;baby;back;background;backup;backward;backwards;bad;badly;bag;baggage;bags;bake;bakers;balance;balanced;ball;ballet;balloon;balls;ban;band;bang;bank;bankrupt;banks;bar;barbara;barber;bare;barely;bargain;bargains;bark;barn;barrel;barrier;bars;base;baseball;based;basement;bases;basic;basically;basin;basis;basket;bat;bath;bathe;bathroom;batteries;battery;battle;battled;bay;be;beach;bead;beam;bean;beans;bear;bearing;bears;beast;beasts;beat;beaten;beautiful;beauty;became;because;become;becomes;becoming;bed;bedroom;bedtime;bee;beef;been;beer;bees;before;beg;began;begin;beginning;begins;begun;behalf;behave;behavior;behaviour;behind;behold;being;belief;believe;believed;believes;bell;bells;belly;belong;belonged;belongs;below;belt;bench;bend;beneath;benefit;benefits;benjamin;bent;berry;beset;beside;besides;best;bet;better;betty;between;beverly;beyond;bible;bicycle;bid;big;bigger;biggest;bill;billion;bills;billy;bind;binding;biological;biology;bird;birds;birth;birthday;bit;bite;bits;bitten;bitter;black;blade;blame;blank;blanket;bleach;bleed;blemish;blend;bless;blew;blind;blink;block;blockage;blocks;blog;blond;blonde;blood;blot;blow;blowing;blown;blue;blunt;blush;board;boards;boardwalk;boast;boat;boating;bob;bobby;bodies;body;boil;bold;boldly;bolt;bomb;bombs;bond;bonds;bone;bones;book;books;boot;boots;border;bore;boring;born;borrow;borrowed;boss;boston;both;bother;bottle;bottom;bought;bounce;bound;boundary;bounds;bow;bowl;box;boxes;boy;boyfriend;boys;brain;brainstorm;brake;brakes;branch;branches;brand;brandon;brass;brave;bravery;brazil;breach;bread;breadth;break;breakfast;breaking;breaks;breakup;breath;breathe;breathing;breed;breeds;breeze;brenda;brian;bribe;bribery;brick;bride;bridge;bridges;brief;briefly;bright;brighten;brilliant;bring;bringing;brings;britain;british;brittany;broad;broadcast;broadway;broke;broken;broker;brother;brothers;brought;brown;browser;bruce;bruise;brush;brushed;bryan;bubble;bucket;budget;buffalo;buffer;bug;bugs;build;builder;builders;building;buildings;builds;built;bulk;bullet;bulletin;bullets;bump;bunch;bundle;bureau;bureaucracy;buried;burn;burned;burning;burns;burnt;burst;bury;bus;bush;business;businesses;businesslike;businessman;bust;busy;but;butter;button;buy;buying;buzz;by;bygone;bypass;cabin;cady;cage;cake;calculate;calculated;calculation;calculator;calendar;california;call;called;calling;calls;calm;came;camera;camp;campaign;campus;can;canal;cancel;cancer;candidate;candy;cannot;cant;cap;capabilities;capable;cape;capital;capitol;captain;caption;capture;captured;car;carbon;card;cards;care;career;careers;careful;carefully;careless;carelessly;carl;carleton;carol;carolina;carolyn;carriage;carried;carries;carry;carrying;cars;cart;carve;case;cases;casey;cash;cast;castle;casual;cat;catalog;catalogue;catastrophic;catch;categories;category;catherine;catholic;cattle;caught;cause;caused;causes;caution;cautious;cavalry;cave;cease;ceiling;celebrate;celebrities;cell;cellphone;cells;cement;cent;center;centers;central;cents;centuries;century;ceremony;certain;certainly;certainty;chain;chair;chairman;chairs;chalk;challenge;challenged;challenges;chamber;champion;champions;championship;championships;chance;chances;change;changed;changes;changing;channel;channels;chapel;chapter;character;characteristic;characteristics;characterized;characters;charge;charged;charges;charles;charlie;charming;chart;charter;chase;cheap;cheat;check;checked;cheek;cheer;cheese;chemical;cheryl;chest;chew;chicago;chicken;chickens;chief;chiefly;child;childhood;children;chile;chimney;china;chinese;choice;choke;cholesterol;choose;choosing;chop;chose;chosen;christian;christina;christine;christmas;christopher;church;churches;cigarette;circle;circles;circuit;circular;circulate;circumstance;circumstances;circus;cited;cities;citizen;citizens;city;civic;civil;civilian;civilization;civilize;claim;claims;clap;clarify;clarity;class;classes;classic;classical;classification;classify;classroom;claws;clay;clean;cleaning;clear;cleared;clearer;clearing;clearly;clerk;clever;click;clicking;client;cliff;climate;climb;climbed;climbing;cling;clinic;clinical;clip;clock;close;closed;closely;closer;closing;cloth;clothe;clothes;clothing;cloud;clouds;cloudy;club;clubs;clues;co;coach;coal;coarse;coarses;coast;coat;cocktail;code;coded;codes;coefficient;coffee;cogent;coil;coin;coincide;coins;cold;collapse;collapsed;collar;colleague;colleagues;collect;collected;collection;collections;collective;collector;collectors;college;colleges;collide;collison;colombia;colonel;colonial;colonies;colony;color;colorado;colored;colorful;colors;colour;column;columns;comb;combat;combination;combine;combined;combustion;come;comedy;comes;comfort;comfortable;coming;command;commander;commands;comment;comments;commerce;commercial;commission;commissioner;commit;committed;committee;commodities;commodity;common;commonly;commons;commune;communicate;communication;communications;communist;communities;community;companies;companion;companionship;company;comparable;compare;compared;comparison;compass;compatible;compel;compensate;compete;competence;competent;competition;competitive;competitor;competitors;compile;complain;complained;complaining;complaint;complaints;complement;complete;completed;completely;completion;complex;complicate;complicated;complication;comply;component;components;compose;composed;composition;compound;compounds;comprehend;comprise;compromise;compulsion;compulsory;compute;computed;computer;computers;computing;conceal;concede;conceive;conceived;concentrate;concentration;concentric;concept;conception;concepts;concern;concerned;concerning;concerns;concert;concerts;conclude;concluded;conclusion;conclusions;concrete;condemned;condense;condition;conditioned;conditions;conduct;conducted;conducting;conductor;confer;conference;conferences;confess;confession;confidence;confident;confidential;configuration;confine;confirmation;confirmed;conflict;conform;confront;confronted;confuse;confusion;congratulate;congratulation;congregation;congress;congressman;connect;connected;connecticut;connection;conquer;conqueror;conquest;conscience;conscious;consciousness;consent;consequence;consequences;consequent;consequently;conservative;conserve;consider;considerable;considerably;consideration;considerations;considered;considering;consist;consisted;consistent;consistently;consisting;consists;console;consolidate;consonant;conspicuous;conspiracy;constant;constantly;constitute;constitution;constitutional;construct;constructed;construction;consult;consume;consumer;consumers;contact;contacts;contain;contained;containing;contains;contaminate;contemporary;contend;content;contents;contest;context;continent;continental;contingent;continually;continue;continued;continues;continuing;continuity;continuous;continuously;contract;contracted;contracts;contradict;contrary;contrast;contribute;contributed;contribution;contributions;control;controlled;controlling;controls;controversial;controversy;convene;convenience;convenient;conveniently;convention;conventional;converge;conversation;conversion;convert;converted;conviction;convictions;convince;convinced;convincing;cook;cookies;cooking;cool;cooling;cooperate;cooperation;cooperative;coordinate;cope;copied;copier;copies;copper;copy;copying;cord;core;corn;corner;corners;corporate;corporation;corporations;corps;correct;correction;correctly;correlate;correspond;correspondence;corresponding;corridor;corrode;cost;costs;cottage;cotton;couch;cough;could;couldn;couldnt;council;counsel;count;counted;counter;counties;counting;countries;country;county;couple;courage;course;court;courts;cousin;cover;coverage;covered;covering;covers;cow;coward;cowardly;cowboy;cowboys;cows;crack;craft;craig;crash;crashed;crawl;crawled;crazed;cream;create;created;creates;creating;creative;creature;creatures;credible;creek;creep;crew;cried;crime;criminal;criminals;crises;crisis;criterion;critic;critical;critically;criticism;critics;critique;crop;cross;crossed;crossing;crossword;crowd;crowded;crown;crucial;cruel;crush;cry;crying;crystal;cuba;cube;cultivate;cultivation;cultivator;cultural;culture;cultured;cultures;cumbersome;cup;cupcake;cure;curiosity;curious;curl;currency;current;currently;currents;curse;cursed;curtain;curve;curved;cushion;custom;customary;customer;customers;customize;customs;cut;cuts;cutting;cycle;cylinder;cynthia;dad;daily;dakota;dam;damage;damn;damp;dance;dancer;dancers;dances;dancing;danger;dangerous;daniel;danielle;dare;daredevil;dark;darken;darkness;dart;dash;data;date;dates;daughter;david;dawn;day;daydream;daylight;days;de;dead;deafen;deal;deals;dealt;dean;dear;death;debate;deborah;debra;debt;decades;decay;deceit;deceive;december;decent;decide;decided;decidedly;decision;decisions;decisive;deck;declaration;declare;declared;decline;decorate;decrease;decreasing;dedicate;dedicated;dedication;deduct;deem;deep;deepen;deeper;deeply;deer;default;defeat;defeats;defect;defence;defend;defendant;defense;defer;deficient;define;defined;definite;definitely;definition;definitions;defintion;deflect;degenerate;degrade;degree;degrees;delaware;delay;delegate;delete;deliberate;deliberately;delicate;delight;delighted;delightful;deliver;delivery;demand;demanded;democracy;democratic;democrats;demonstrate;demonstrated;demonstration;denise;denmark;dennis;denote;density;deny;department;departments;depend;dependence;dependent;depending;depends;depress;depressed;depression;deprive;depth;derive;derived;descend;descendant;descent;describe;described;describes;description;desegregation;desert;deserve;design;designed;designs;desirable;desire;desired;desires;desk;desks;desperate;desperately;despite;destiny;destroy;destroyed;destruction;destructive;detail;detailed;details;detained;detect;detective;detergent;determination;determine;determined;determines;determining;detriment;develop;developed;developers;developing;development;developments;deviate;device;devices;devise;devote;devoted;diagnose;diagram;diameter;diamond;diana;diane;dictate;dictionary;did;didn;didnt;die;died;diet;differ;difference;differences;different;difficult;difficulties;difficulty;diffuse;diffusion;dig;digest;digestion;digit;digital;dignity;dilemma;dilute;dimension;dimensions;dine;diner;diners;dining;dinner;dip;diplomatic;direct;directed;direction;directions;directly;director;directors;directory;dirt;dirty;disadvantage;disagree;disappear;disappearance;disappeared;disappoint;disappointed;disappointment;disapprove;disarm;disaster;discern;discharge;discipline;disciplines;discomfort;discontent;discount;discourse;discover;discovered;discovery;discrete;discrimination;discuss;discussed;discusses;discussion;discussions;disease;disemvowel;disgust;dish;dishes;dislike;dismember;dismiss;disorganized;dispense;disperse;displace;displacement;display;displayed;displays;disposal;dispose;disprove;dispute;disregard;disrespect;dissatisfaction;dissatisfy;dissect;dissipate;dissolve;distance;distances;distant;distinct;distinction;distinctive;distinguish;distinguished;distort;distribute;distributed;distribution;district;districts;disturb;disturbed;disturbing;ditch;dive;diverge;diverse;divert;divide;divided;dividend;divine;division;divorce;do;doc;doctor;doctors;doctrine;document;documents;does;doesn;doesnt;dog;doghouse;dogs;doing;doll;dollar;dollars;domain;domestic;dominant;dominate;dominated;donald;done;donkey;donna;dont;door;doors;doris;dorothy;dot;dots;double;doubt;doubtful;douglas;down;downhill;download;downtown;dozen;dr;draft;drag;drain;drama;dramatic;dramatically;dramatize;drank;drastic;draw;drawer;drawing;drawings;drawn;dream;dreamed;dreams;dreamt;dress;dressed;dressing;drew;dried;drill;drink;drinking;drinks;drip;drive;driven;driver;drivers;driveway;driving;drop;dropped;drops;drove;drown;drug;drugs;drum;drunk;dry;drying;duck;ducks;due;dug;dull;durable;duration;during;dust;dutch;duties;duty;dvd;dwell;dying;dylan;dynamic;dysfunctional;each;eager;ear;earlier;earliest;early;earn;earnings;ears;earth;ease;easier;easily;east;easy;eat;eaten;eating;ebay;economic;economical;economy;edges;edible;edit;edited;edition;editor;editorial;editors;educate;educated;educates;education;educational;educator;edward;effect;effective;effectively;effectiveness;effects;efficiency;efficient;effort;efforts;egg;eggs;egypt;eight;eighteen;eighteenth;eighty;either;elaborate;elastic;elder;elderly;elect;elected;electing;election;electric;electrical;electrician;electricity;electronic;electronics;element;elementary;elements;elephant;elephants;elevate;eleven;elicit;eliminate;eliminated;elizabeth;ellen;else;elsewhere;emancipate;embarrass;embody;embrace;emerge;emerged;emergency;emily;emma;emotion;emotional;emotions;emphasis;emphasize;emphatic;empire;empirical;employ;employed;employee;employees;employment;empty;enable;enacted;enclose;enclosed;enclosure;encounter;encountered;encounters;encourage;encouraged;encouraging;end;ended;ending;endless;endure;endured;enemies;enemy;energy;enforce;enforced;enforcement;engaged;engagement;engine;engineer;engineering;engineers;engines;england;english;enhance;enjoy;enjoyed;enjoyment;enlarged;enlighten;enlist;enormous;enormously;enough;enrich;ensure;enter;entered;entering;enterprise;entertain;entertainment;enthusiasm;enthusiastic;entire;entirely;entitled;entity;entrance;entries;entry;enumerate;envious;environment;environmental;envy;episode;episodes;equal;equality;equally;equate;equation;equator;equilibrium;equip;equipment;equipped;equitable;equity;equivalent;eric;error;errors;escape;especially;essay;essence;essential;essentially;establish;established;establishing;establishment;estate;estimate;estimated;estimates;etc;eternal;ethan;ethical;ethics;eugene;euro;europe;european;evacuated;evaluate;evaluation;evaporate;eve;evelyn;even;evening;event;events;eventual;eventually;ever;everlasting;evermore;every;everybody;everyday;everyone;everything;everywhere;evidence;evident;evidently;evoke;evolve;exact;exactly;examination;examine;examined;examines;example;examples;exceed;excellence;excellent;except;excepting;exception;exceptions;excess;excessive;exchange;excite;excited;excitement;exciting;exclaimed;exclude;excluding;exclusive;exclusively;excuse;execute;executive;exempt;exercise;exercises;exert;exhaust;exhibit;exhibition;exile;exist;existed;existence;existing;exists;expand;expanded;expanding;expanse;expansion;expect;expectations;expected;expects;expedite;expel;expenditures;expense;expensive;experience;experienced;experiences;experiment;experimental;experiments;expert;experts;explain;explained;explains;explanation;explicit;explode;exploit;exploration;explore;explosion;explosive;exponent;export;exporting;expose;exposed;exposure;express;expressed;expressing;expression;extant;extend;extended;extending;extension;extensive;extensively;extent;external;extinguish;extra;extract;extraordinary;extreme;extremely;eye;eyebrow;eyes;fabric;fabrics;face;facebook;faced;faces;facilitate;facilities;facing;fact;faction;factor;factories;factors;factory;facts;factual;faculty;fade;fail;failed;fails;failure;failures;faint;fair;fairly;faith;faithful;fall;fallacy;fallen;falling;fallout;falls;false;fame;familiar;families;family;famous;fan;fancy;fans;fantastic;far;fares;farm;farmer;farmers;farming;farms;farsighted;farther;fascinating;fascination;fashion;fast;fasten;fastened;faster;fastest;fat;fatal;fate;father;fathers;fatigue;fatten;fault;faulty;favor;favorable;favorite;favors;favour;fax;fear;fears;feasible;feast;feather;feathers;feature;featured;features;february;fed;federal;federation;feeble;feedback;feeding;feel;feeling;feelings;feels;fees;feet;felix;fell;fellow;fellowship;felt;female;females;fertile;festival;fetch;fever;few;fewer;fibers;fiction;field;fields;fierce;fifteen;fifth;fifty;fig;fight;fighting;fights;figure;figured;figures;filament;file;filing;fill;filled;filling;film;films;filter;final;finalize;finally;finance;financed;financial;financing;find;finding;findings;finds;fine;finest;finger;fingers;finish;finished;finite;finland;fire;fired;fireplace;fires;firing;firm;firmly;firms;first;fiscal;fish;fishing;fit;fits;fitted;five;fix;fixed;flag;flame;flap;flare;flash;flat;flatten;flavor;flavors;flavour;fled;flee;flew;flexible;flies;flight;fling;float;floating;flood;floor;florida;flour;flow;flower;flowers;flown;flows;fluctuate;fluent;fluid;flux;fly;flying;foam;foams;focus;fog;foil;fold;folk;folklore;folks;follow;followed;following;follows;fond;food;foods;fool;foolish;foot;football;footprint;for;forbid;force;forced;forces;forecast;forego;foreign;foresee;forest;forests;foretell;forever;forgave;forget;forgive;forgiven;forgo;forgot;forgotten;fork;form;formal;format;formation;formatting;formed;former;formerly;forming;forms;formula;formulas;formulate;forsake;fort;forth;fortunate;fortunately;fortune;forty;forum;forward;fossil;fought;found;foundation;founded;four;fourteen;fourth;fourty;fox;fraction;fractions;fragment;frame;frames;framework;france;frances;frank;fraternal;fraud;free;freedom;freely;freeze;freight;french;frenchfries;frequencies;frequency;frequent;frequently;fresh;friction;friday;friend;friendliness;friendly;friends;friendship;fright;frighten;frightened;frightening;frog;from;front;frontal;frontier;froze;frozen;fruit;fruits;frustrate;fry;fuel;fulfil;fulfill;full;fully;fun;function;functional;functions;fund;fundamental;funded;funding;funds;funeral;funny;fur;furnish;furnished;furnishing;furniture;further;furthermore;fuse;future;futures;gaiety;gain;gained;gains;galaxy;gallery;gallon;gallons;game;games;gang;gap;garage;garbage;garden;gardens;gary;gas;gasoline;gate;gather;gathered;gathering;gave;gaze;gear;geek;geeks;general;generally;generate;generation;generations;generous;genius;genres;gentle;gentleman;gentlemen;gently;genuine;geography;geometry;george;georgia;gerald;germ;german;germans;germany;gesture;get;gets;getting;giant;giants;gift;gigantic;gin;girl;girlfriend;girls;give;given;gives;giving;glad;glance;glanced;glass;glasses;glee;glide;global;globe;gloria;glory;glossary;glove;glow;glue;go;goal;goals;goat;god;gods;goes;going;gold;golden;golf;gone;good;goodbye;goodness;goods;google;goose;got;gotten;govern;governing;government;governmental;governments;governor;grab;grabbed;grace;grade;grades;grading;gradual;gradually;graduate;graduating;grain;grains;grammar;grand;grandfather;grandmother;grant;granted;grants;grapevine;graph;grasp;grass;grate;grateful;grave;gravity;gray;grayer;grease;great;greater;greatest;greatly;greece;greed;greek;greeks;green;greet;greeted;greetings;gregory;grew;grey;grin;grind;grinned;grip;groan;groove;ground;grounds;group;grouped;groups;grow;growing;grown;grows;growth;guarantee;guard;guards;guess;guest;guests;guidance;guide;guided;guilt;guilty;gulf;gun;gyro;habit;habitat;habits;had;hadnt;hair;haircut;half;halfway;hall;hallway;halt;ham;hamburger;hammer;hampshire;hand;handed;handful;handle;handled;handling;hands;handshake;handsome;handwrite;handwriting;hang;hanging;hannah;happen;happened;happening;happens;happily;happiness;happy;harass;harbor;harbors;harbour;hard;harden;harder;hardly;hardy;harm;harmful;harmless;harmony;harold;harry;harsh;harvest;has;haste;hasten;hat;hate;hats;haunt;have;haven;havent;having;hawaii;hay;he;head;headache;headed;heading;headquarters;heal;health;healthy;heap;hear;heard;hearing;heart;hearts;heat;heated;heather;heating;heaven;heavenly;heavier;heavily;heavy;hed;heel;heels;height;heighten;held;helen;hell;hello;help;helped;helpful;helping;helpless;helps;hemisphere;hen;hence;henry;her;herd;here;hereafter;hereby;hereditary;heredity;herein;heritage;hero;heroic;hers;herself;hes;hesitate;hesitated;hesitation;hi;hid;hidden;hide;hierarchy;high;higher;highest;highly;highway;hill;hills;him;himself;hinder;hindrance;hindsight;hinge;hire;hired;hiring;his;historic;historical;history;hit;hoard;hold;holder;holding;holds;hole;holes;holiday;hollow;hollywood;holy;home;homecoming;homemade;homes;hometown;homework;homogeneous;honest;honesty;honey;honor;honored;honorific;hook;hop;hope;hoped;hopeful;hopefully;hopes;hoping;horizon;horizontal;horn;horns;horror;horse;horses;hospital;hospitals;hostile;hot;hotel;hotels;hour;hours;house;household;houses;housewife;hover;how;howard;however;hug;huge;hum;human;humane;humanity;humans;humble;humor;humorous;humour;hundred;hundreds;hung;hungary;hunger;hungry;hunt;hunter;hunters;hunting;hurrah;hurried;hurry;hurt;husband;hut;hypothesis;hypothesize;ice;iceland;id;idaho;ideal;ideally;ideas;identical;identification;identified;identify;identity;ideological;idle;if;ignorant;ignore;ignored;ill;illegal;illinois;illness;illuminate;illusion;illustrate;illustrated;illustration;im;image;images;imaginary;imagination;imaginative;imagine;imagined;imitate;imitation;immediate;immediately;immense;impact;impacted;imperial;implement;implications;implicit;imply;implying;import;importance;important;importantly;impose;imposed;impossible;impress;impressed;impressions;impressive;improve;improved;improvement;improvements;improving;improvise;impulse;in;inadequate;inbox;inc;incentive;incessant;inch;inches;incident;incidents;incline;inclined;include;included;includes;including;inclusive;income;incompatible;inconsistent;incorporate;increase;increased;increases;increasing;increasingly;incredible;incredibly;indeed;independence;independent;index;indexed;indexing;india;indian;indiana;indians;indicate;indicated;indicates;indication;indigenous;indirect;individual;individuals;indonesia;indoor;induce;industrial;industries;industry;ineffective;inevitable;inevitably;infer;inference;inferior;inflation;influence;influenced;influential;inform;information;informed;ingenious;inherent;inherited;inhibit;initial;initiate;initiative;inject;injure;injured;injuries;injury;ink;inlay;inn;innate;inner;innocence;innocent;innovate;innovation;input;inquire;inquiry;insect;insects;insert;inserting;inside;insight;insist;insisted;inspect;inspection;inspire;inspired;instability;install;installed;instance;instances;instant;instead;instinct;institute;institution;institutions;instruct;instruction;instructions;instructor;instrument;instruments;insufficiently;insult;insulted;insulting;insurance;insure;insured;integer;integrate;integration;intellect;intellectual;intelligence;intelligent;intend;intended;intense;intensely;intensify;intensity;intensive;intention;intentional;intentions;interact;interactions;interest;interested;interesting;interests;interface;interfere;interference;interior;interlay;interlock;interlude;intermediate;intermittent;internal;international;internet;interpret;interpretation;interpreted;interrupt;interruption;intersect;interval;intervals;intervene;intervention;interview;interviews;intimacy;intimate;into;intoxicate;intriguing;intrinsic;introduce;introduced;introduction;intuitive;invade;invariably;invent;invented;invention;inventor;inventors;inventory;inverse;invest;investigate;investigated;investigating;investigation;investigations;investment;investor;investors;invisible;invitation;invite;invited;invoke;involve;involved;involves;involving;inward;iowa;iraq;ireland;irish;iron;ironic;irregularities;irrigate;irritate;is;island;islands;isnt;isolate;isolated;israel;issue;issued;issues;it;italian;italy;itch;item;its;itself;ive;jack;jacket;jacob;jacqueline;jail;jam;jamaica;james;jane;janet;janice;january;japan;japanese;jar;jason;jaw;jazz;jealous;jealousy;jean;jeffrey;jelly;jennifer;jeremy;jerk;jerry;jersey;jesse;jessica;jet;jewel;jimmy;joan;job;jobs;joe;jog;john;johnny;join;joined;joining;joint;joke;jonathan;jones;jordan;jose;joseph;joshua;journal;journey;joy;joyce;juan;judge;judges;judgment;judicial;judith;judy;juggle;julia;julie;july;jump;jumped;jumping;june;jungle;junior;juniors;jurisdiction;jury;just;justice;justified;justify;justin;kansas;karen;katherine;kathleen;kathryn;kathy;kayla;keep;keeping;keeps;keith;kelly;kenneth;kentucky;kept;kettle;kevin;key;keys;kid;kids;kill;killed;killer;killing;kimberly;kind;kindly;kindness;kindred;kinds;king;kingdom;kiss;kitchen;knee;kneel;knees;knew;knife;knit;knock;knocked;knockout;knot;know;knowing;knowledge;known;knows;kyle;label;labels;labor;laboratory;lack;lacked;lacking;ladder;lady;laid;lain;lake;lakes;lamp;land;landed;landing;landlord;lands;landscape;language;languages;laptop;large;largely;larger;largest;larry;last;lasted;late;lately;later;latest;latin;latter;laugh;laughed;laughing;laughter;launch;launched;laura;lauren;law;lawrence;laws;lawyer;lawyers;lay;layers;lazy;lead;leader;leaders;leadership;leading;leaf;league;lean;leaned;leap;leaped;learn;learned;learning;learnt;least;leather;leave;leaves;leaving;lecture;led;lee;left;leg;legacy;legal;legend;legible;legislate;legislation;legislative;legislators;legislature;legitimate;legs;leisure;lend;length;lengthen;lengths;lens;lent;less;lessen;lesser;lesson;lessons;let;lets;letter;letters;letting;level;levels;lever;leverage;lewd;liable;liberals;liberate;liberty;librarian;libraries;library;licence;license;licensed;lick;lid;lie;lies;life;lifeguard;lifetime;lift;lifted;light;lighten;lighting;lightly;lightning;liked;likelihood;likely;likeness;likes;lillian;limb;limit;limitations;limited;limits;lincoln;linda;line;linear;lines;linguistic;link;linked;lion;lip;lips;lipstick;liquid;liquidation;liquor;lisa;list;listed;listen;listened;listeners;listening;listings;lists;literally;literary;literature;litigate;little;live;lived;lively;lives;living;load;loaded;loads;loaf;loan;loans;lobby;local;locally;locate;located;location;locations;lock;locked;locking;locomotion;lodge;log;logic;logical;logs;london;lonely;long;longer;look;looked;looking;lookout;looks;loose;loosen;lord;lori;lose;losing;loss;losses;lost;lot;lots;loud;louis;louisiana;love;loved;lovely;lover;low;lower;lowered;lowest;loyal;loyalty;luck;lucky;lumber;lump;lunch;lung;lungs;luxury;lying;machine;machinery;machines;mad;made;magazine;magazines;magic;magnet;magnetic;magnificent;magnify;magnitude;mail;mailbox;mailing;main;maine;mainland;mainly;maintain;maintained;maintaining;maintains;maintenance;maize;major;majority;make;makers;makes;making;males;mall;mama;man;manage;managed;management;manager;managers;managing;manifest;manipulate;mankind;manner;mans;manual;manufacture;manufactured;manufacturer;manufacturers;manufacturing;many;map;marble;march;margaret;margin;maria;marie;marilyn;mark;marked;market;marketing;markets;marks;marriage;marriages;married;marry;mars;marshal;mart;martha;mary;maryland;mason;mass;massachusetts;massage;masses;massive;master;masterpiece;mat;match;matchbook;matched;matching;mate;material;materials;maternal;math;mathematical;mathematics;matrix;matter;matters;matthew;mature;maturity;maximum;may;maybe;mayor;me;meal;meals;mean;meaning;meaningful;meanings;means;meant;meantime;meanwhile;measure;measured;measurement;measurements;measures;measuring;meat;mechanic;mechanical;mechanism;meddle;mediate;medical;medicine;medium;meet;meeting;meetings;meets;megan;melissa;melody;melt;melted;melting;member;members;membership;memorial;memorise;memorize;memory;men;mend;mental;mention;mentioned;mentor;merchandise;merchant;merchants;mercy;mere;merely;merge;merged;merger;merging;merit;merry;mess;message;messages;messenger;met;metabolism;metal;metals;metaphor;method;methods;metropolitan;mexican;mexico;mice;michael;michelle;michigan;microscope;middle;midnight;might;mighty;migrate;mike;mild;mildred;mile;miles;military;milk;million;millions;mills;mind;minds;mine;mineral;minerals;mines;mini;minimal;minimum;minister;minnesota;minor;minority;minus;minute;minutes;miracle;mirror;misconceive;miserable;misery;mishap;mislead;miss;missed;missile;missiles;missing;mission;missionary;mississippi;missive;missouri;misspell;mist;mistake;misunderstand;mix;mixed;mixture;mixup;moan;mobile;mode;model;moderate;moderation;modern;modest;modestly;modesty;modify;moist;moisture;mold;molecular;molecules;moment;momentary;moments;momentum;monday;money;monitor;monitoring;monkey;monopoly;montana;month;monthly;months;monument;mood;moon;moonlight;moor;moral;morality;more;moreover;morning;morocco;mortgage;most;mostly;motel;mother;motherhood;motherly;mothers;motion;motivate;motivation;motive;motives;motor;motorcycle;mount;mountain;mountains;mountaintop;mounted;mourn;mouse;mouth;move;moved;movement;movements;movers;moves;movie;movies;moving;mow;mr;mrs;much;mud;muddle;mug;multiple;multiplication;multiplied;multiply;municipal;murder;muscle;muscles;museum;music;musical;musician;musicians;must;mutual;my;myself;mysteries;mysterious;mystery;myth;nail;nails;naked;name;named;namely;nancy;narrate;narrative;narrow;nathan;nation;national;nations;native;natural;naturally;nature;naval;navigate;navy;near;nearby;nearer;nearest;nearly;neat;neatly;nebraska;necessarily;necessary;necessity;neck;need;needed;needing;needle;needs;negative;neglect;neglectful;negotiate;negotiations;neighbor;neighborhood;neighboring;neighbors;neither;nephew;nerd;nerds;nerves;nervous;nest;netherlands;network;networking;networks;neutral;nevada;never;nevertheless;new;newer;newest;newly;news;newspaper;newspapers;next;nice;niche;nicholas;nicole;niece;night;nightmare;nighttime;nineteen;ninety;ninth;no;noble;nobody;nod;nodded;noise;nominate;non;none;nonsense;noon;nor;norm;normal;normalize;normally;norms;north;northern;northwest;norway;nose;not;notable;notably;notate;note;notebook;noted;nothing;notice;noticed;notified;notion;noun;nouns;novel;novels;november;now;nowadays;nowhere;nuclear;nude;nuisance;null;number;numbers;numeral;numerals;numerous;nurse;nursery;nut;nutrient;nutrients;nuts;nutshell;oar;oath;obedience;obedient;obey;object;objection;objective;objectives;objects;obligations;oblige;obliged;observation;observations;observe;observed;observers;obsolete;obstacle;obstruct;obtain;obtained;obvious;obviously;occasion;occasional;occasionally;occasions;occupation;occupied;occupy;occur;occurred;occurrence;occurring;occurs;ocean;oceans;october;odd;of;off;offence;offend;offense;offensive;offer;offered;offering;offerings;offers;officer;officers;offices;official;officials;officiate;offspring;often;oh;ohio;oil;okay;oklahoma;old;older;oldest;olympic;olympics;omission;omissions;omit;omitted;on;one;ones;online;only;onto;open;opened;opening;openings;openly;opens;opera;operate;operated;operating;operation;operational;operations;operator;operators;opinion;opinions;opponent;opportunities;oppose;opposed;opposite;opposition;optimal;option;or;oral;orange;orbit;order;ordered;orderly;orders;ordinarily;ordinary;oregon;organic;organization;organizations;organize;organized;orientate;oriented;origin;original;originally;originate;ornament;ornate;oscillate;other;others;otherwise;ought;ounce;ounces;our;ourselves;out;outcome;outdoor;outer;outfield;outline;outlook;output;outputs;outside;outstanding;outward;oven;over;overall;overcome;overdo;overdraw;overflow;overhead;overhear;overlap;overnight;overseas;oversee;overtake;overthrow;overturn;overused;overweight;overwhelming;owe;owen;owes;own;owned;owner;owners;ownership;owning;oxidation;oxygen;pacific;pack;package;packed;pad;paddle;page;pages;paid;pain;painful;paint;painted;painter;painting;paintings;pair;pakistan;palace;pale;pamela;pan;pancake;panic;papa;paper;paperback;papers;parade;paragraph;parallel;parasite;parasites;parcel;pardon;parent;parenthesis;parents;paris;park;parked;parking;parliament;part;partial;partially;participate;participation;particle;particles;particular;particularly;parties;partly;partner;parts;party;pass;passage;passages;passed;passenger;passengers;passes;passing;passion;passive;password;past;paste;pasted;pastry;pasture;pat;patent;path;patience;patient;patients;patricia;patrick;patriotic;patrol;pattern;patterns;paul;pause;paused;paw;pay;payback;paying;payment;payments;peace;peaceful;pearl;peas;peasant;peck;peculiar;pedal;peel;peep;pen;penalty;pencil;pendulum;pennsylvania;penny;people;peoples;pepper;per;perceive;percent;percentage;perception;perfect;perfection;perfectly;perform;performance;performances;performed;perhaps;period;periods;permanent;permission;permit;permits;permitted;perpendicular;perpetual;persist;person;personal;personality;personally;personnel;persons;perspective;persuade;persuaded;persuasion;pertinent;pervade;pet;peter;petitioner;phenomena;phenomenon;philadelphia;philip;philippines;phillip;philosophy;phone;photo;photograph;photography;phrase;physical;physically;physics;piano;pick;picked;picking;pickup;picture;pictured;pictures;pie;piece;pieces;pierce;pig;pigeon;pigs;pike;pile;pilot;pin;pinch;pine;pink;pinpoint;pioneer;pipe;pistol;pitch;pitcher;pity;place;placed;placement;places;placing;plain;plains;plan;plane;planes;planet;planetary;planets;planned;planning;plans;plant;planted;plants;plastic;plastics;plate;plates;platform;play;played;player;players;playground;playing;plays;plead;pleasant;please;pleased;pleasure;plenty;plot;plow;pluck;plug;plural;plus;pocket;podcast;poem;poems;poet;poetic;poetry;poets;point;pointed;pointing;points;poison;poke;poland;pole;police;policeman;policies;policy;polish;polite;political;politician;politicians;politics;pollution;pond;ponder;pont;pony;pool;poor;poorer;poorly;pop;popcorn;popular;population;porch;port;portion;pose;position;positions;positive;positively;possess;possessed;possession;possessor;possibilities;possibility;possible;possibly;post;postpone;postulate;pot;potato;potatoes;potential;pound;pounds;pour;poured;poverty;powder;power;powered;powerful;powers;practically;practice;practiced;practices;practise;pragmatic;prairie;praise;praised;pray;prayer;preach;preached;precede;preceding;precious;precipitate;precise;precisely;precision;predict;predicted;prefer;preference;preferences;preferred;prefers;prejudice;preliminary;premature;premier;premise;preparation;prepare;prepared;preparing;prescribe;presence;present;presentation;presented;presently;presents;preserve;preset;preside;president;press;pressed;pressing;pressure;pressures;prestige;presumably;presume;pretend;pretense;pretty;prevail;prevent;prevented;prevention;previous;previously;prey;price;prices;prick;pride;priest;primarily;primary;prime;primitive;prince;princess;principal;principle;principles;print;printed;prior;priority;prison;prisoners;privacy;private;privilege;prize;probabilities;probability;probable;probably;problem;problems;procedure;procedures;proceed;proceeded;process;processed;processes;processing;procession;proclaim;procure;procurement;produce;produced;producer;produces;producing;product;production;productive;products;profess;profession;professional;professionally;professor;profit;profits;profound;program;programming;programs;progress;prohibit;prohibited;prohibition;project;projects;prominent;promise;promised;promises;promising;promote;promotion;promotions;prompt;prompting;promptly;prone;pronounce;pronunciation;proof;proofread;propaganda;propagate;propensity;proper;properly;properties;property;proportion;proposal;proposals;propose;proposed;proprietor;prose;prospect;prospective;prospects;prosper;protect;protected;protecting;protection;protein;protest;protestant;proud;prove;proved;proves;provide;provided;providence;provider;providers;providing;province;provision;provisions;provocative;provoke;prudence;psychological;psychology;public;publication;publications;publicity;publicize;publicly;publish;published;publisher;pull;pulled;pulling;pump;pumped;punch;punctual;punctuation;puncture;punish;punishment;pupil;pupils;puppy;purchase;purchased;purchases;pure;purely;purple;purport;purpose;purposes;pursuant;pursue;push;pushed;pushing;put;puts;putting;puzzle;puzzling;qualification;qualifications;qualified;qualify;qualities;quality;quantity;quarrel;quart;quarter;quarters;quarts;queen;queries;query;question;questioned;questioning;questions;quickly;quicksand;quiet;quietly;quit;quite;quotation;quote;quoted;rabbit;race;rachel;racial;racing;radar;radiate;radiation;radio;radius;rail;railroad;rain;rainbow;raise;raised;raising;rake;ralph;ran;ranch;random;randomize;randy;rang;range;ranging;rank;ranks;rapid;rapidly;rarely;rate;rather;rating;ratio;rational;raw;ray;raymond;rays;razor;reach;reached;reaches;reaching;reaction;reactionary;reactions;read;reader;readers;readily;reading;ready;real;realign;realise;realism;realistic;reality;realization;realize;realized;really;rear;reason;reasonable;reasonably;reasons;rebecca;rebel;recall;recalled;receipt;receive;received;receives;receiving;recent;recently;reception;recipe;recognise;recognition;recognize;recognized;recommend;recommendation;recommendations;recommended;reconcile;record;recorded;recording;records;recovery;recreation;recruit;rectangle;recur;red;reduce;reduced;reducing;refer;reference;references;referred;refers;refine;reflect;reflected;reflecting;reflection;reflections;reflects;refrain;refresh;refrigerator;refund;refuse;refused;refute;regard;regarded;regarding;regardless;regards;regime;regiment;region;regional;regions;register;registered;registration;regret;regular;regularly;regulate;regulating;regulations;rehabilitation;reign;reinforce;reinforced;rejected;rejoice;relate;related;relation;relations;relationship;relationships;relative;relatively;relatives;relax;release;released;releases;relevance;relevant;reliable;relief;relieve;relieved;relieving;religion;religious;rely;remain;remainder;remained;remaining;remains;remark;remarkable;remarked;remarks;remedy;remember;remembered;remind;reminded;remote;removable;removal;remove;removed;removing;renaissance;render;rendered;rent;renter;reorganization;reorganize;repair;repeat;repeated;repetition;replace;replaced;replacement;replacements;replied;reply;report;reported;reporter;reporters;reports;represent;representative;representatives;represented;representing;represents;repress;reproduce;reproduction;republic;republican;republicans;reputation;request;require;required;requirement;requirements;requiring;rescue;research;researching;resent;reservation;reserved;reservoir;residence;resident;residential;residents;residue;resign;resistance;resolute;resolution;resolve;resolved;resonant;resource;resources;respect;respectable;respective;respectively;respects;respond;responded;response;responses;responsibilities;responsibility;responsible;rest;restated;restating;restaurant;restore;restored;restrict;restrictions;result;resulted;resulting;results;resumed;retail;retailers;retain;retained;retard;retire;retired;retirement;retrieve;return;returned;returning;returns;reveal;revealed;revenge;revenue;revenues;reverberate;reverend;reverse;review;revile;revise;revive;revolt;revolution;revolutionary;revolve;reward;rhode;rhyme;rhythm;ribbon;rice;rich;richard;rid;ridden;ride;ridge;riding;rifle;rifles;right;rightful;rights;rigid;rigor;ring;rings;rinse;ripe;ripen;rise;risen;rises;rising;risk;risked;risks;ritual;rival;rivalry;river;rivers;road;roads;roar;roast;roasted;rob;robbery;robert;rock;rocket;rocks;rocky;rod;rode;roger;role;roles;roll;rolled;rolling;roman;romania;romantic;rome;ronald;roof;room;roommate;rooms;root;roots;rose;rot;rotate;rotating;rotten;rough;roughly;round;rounded;roundup;route;routine;row;rows;roy;royal;royalty;rub;rubbed;rubber;rubbish;rude;rudely;rug;ruin;rule;ruled;ruler;rules;ruling;rumour;run;rung;running;runs;rural;rush;rushed;russell;russia;russian;russians;rust;ruth;ryan;sack;sacrifice;sad;sadden;saddle;sadly;safe;safeguard;safely;safer;safety;said;sail;sailboat;sailed;sailing;sailor;sailors;sake;salary;sale;sales;salesman;salmon;salon;salt;salvation;sam;samantha;same;sample;samples;sampling;samuel;sand;sandbox;sandpaper;sandra;sang;santa;sara;sarah;sat;satellite;satellites;satisfaction;satisfactory;satisfied;satisfy;saturate;saturday;saucer;savage;save;saved;saving;savings;saw;sawmill;say;saying;says;scalar;scale;scales;scan;scarce;scarcely;scare;scared;scatter;scattered;scene;scenery;scenes;schedule;scheduled;scheme;scholars;scholarship;school;schools;science;sciences;scientific;scientist;scientists;scissors;scold;scope;scorch;score;scorn;scott;scramble;scrambled;scrape;scratch;scream;screen;screw;scribble;script;scripts;scrub;sea;seal;sean;seaport;search;searching;seas;season;seat;seated;seats;second;secondary;secondly;seconds;secrecy;secret;secretary;secrete;secrets;section;sections;sector;secure;security;see;seed;seeds;seeing;seek;seeking;seem;seemed;seeming;seems;seen;sees;segment;seize;seized;seizing;seizure;seldom;select;selected;selection;self;selfish;sell;selling;sellout;selves;senate;senator;send;sender;sending;senior;sense;sensible;sensitive;sensitivity;sensual;sent;sentence;sentences;sentiment;separate;separated;separately;separation;september;sequence;sergeant;series;serious;seriously;servant;servants;serve;served;server;serves;service;services;serving;session;sessions;set;sets;setting;settings;settle;settled;settlement;settlers;seven;seventeen;seventh;seventy;several;severe;sew;sex;sexual;shade;shadow;shadows;shaft;shake;shaking;shall;shallow;shame;shape;shaped;shapes;share;shared;shares;sharing;sharon;sharp;sharpen;sharply;shave;she;shear;shed;sheep;sheet;sheets;shelf;shell;shells;shelter;shelters;sheriff;shes;shield;shielding;shift;shifted;shilling;shine;shining;shinning;ship;shipping;ships;shirley;shirt;shiver;shock;shoe;shoes;shoestring;shook;shoot;shooting;shop;shopper;shoppers;shopping;shore;short;shortcut;shorten;shorter;shortly;shorts;shot;shots;should;shoulder;shoulders;shouldn;shout;shouted;shouting;shovel;show;showed;shower;showing;shown;shows;shrink;shrinking;shrug;shuffle;shut;sibling;sick;side;sides;sidewalk;sigh;sighed;sight;sign;signal;signals;signature;significance;significant;signify;signs;silence;silencing;silent;silk;silly;silver;similar;similarly;simple;simplest;simplicity;simplify;simply;simultaneous;simultaneously;sin;since;sincere;sincerely;sing;singing;single;sink;sip;sir;sister;sisters;sit;site;sites;sitter;sitting;situation;situations;six;sixteen;sixth;sixties;size;sizes;sizzling;skeleton;sketch;ski;skill;skilled;skills;skin;skins;skip;skirt;sky;skype;slabs;slap;slave;slavery;slaves;slay;sleep;sleeping;slender;slept;slid;slide;slight;slightly;slim;sling;slink;slip;slipped;slippery;slit;slope;slow;slowed;slowly;small;smaller;smallest;smart;smash;smell;smile;smiled;smiling;smite;smith;smoke;smooth;snake;snakes;snapped;snatch;sneak;sneeze;sniff;snore;snow;snowman;snowstorm;so;soak;soap;social;socialist;societies;society;sock;socks;soft;soften;softly;software;soil;solar;sold;soldier;soldiers;solely;solid;solitary;solution;solutions;solve;solved;some;somebody;someday;somehow;someone;something;sometime;sometimes;somewhat;somewhere;son;song;songs;sons;soon;soothe;sophisticated;sorrow;sorry;sort;sorting;sought;soul;souls;sound;sounded;sounds;soup;sour;source;sources;south;southeast;southern;southerners;sovereign;sovereignty;soviet;sow;space;spaces;spaceship;spade;spain;spam;span;spanish;spare;spark;sparkle;spatial;speak;speaker;speaking;special;specialist;specialists;species;specific;specifically;specified;specify;specifying;specimen;spectrum;speculate;speech;speeches;speed;spell;spelled;spelling;spencer;spend;spending;spent;sphere;spider;spill;spine;spinning;spiral;spirit;spirits;spiritual;spit;spite;splendid;split;spoil;spoke;spoken;sponge;sponsor;sponsored;spontaneous;spoon;sport;sports;spot;spots;spouse;spray;sprayed;spread;spring;springs;sprout;square;squares;squash;squeak;squeal;st;stable;stadium;staff;stage;stain;staining;stair;stairs;stalk;stamp;stand;standards;standing;stands;star;stare;stared;staring;starlight;starring;stars;start;started;starting;startled;starts;starve;state;stated;statement;statements;states;station;stationary;stations;statistic;statistics;status;stay;steadily;steady;steal;steam;steel;steep;steer;stem;stems;step;stephanie;stephen;stepped;stepping;steps;stereotype;stern;steven;stick;sticks;sticky;stiff;stiffen;still;stimulate;sting;stings;stink;stipulate;stipulation;stir;stirring;stitch;stock;stockholders;stocking;stocks;stomach;stone;stones;stood;stop;stopped;stops;storage;store;stored;stores;stories;storm;stormy;story;storybook;stove;straight;straighten;strange;stranger;strap;strata;strategic;strategy;straw;stream;streaming;streamline;streams;street;streets;strength;strengthen;stress;stressed;stresses;stretch;stretched;strictly;stride;strike;strikes;striking;string;strip;stripe;strips;strive;stroke;strong;stronger;strongly;struck;structure;struggle;stuck;student;students;studied;studies;studio;study;studying;stuff;stumble;stumbled;stupid;stupidly;style;styles;subdivide;subjected;subjective;sublet;submerge;submitted;subordinate;subscription;subsequent;subside;subsidize;substance;substances;substantial;substantially;substrate;subtract;subtracting;suburban;succeed;success;successful;successfully;succession;sucessful;such;suck;sucks;sudden;suddenly;suffer;suffered;suffering;suffice;sufficiently;suffix;sugar;suggest;suggestion;suggestions;suggests;suit;suitable;suitcase;suite;suited;suits;sum;summarize;summary;summer;summertime;sun;sunburn;sunday;sunflower;sung;sunlight;superficial;superior;superstition;supervise;supervision;supper;supplement;supplemental;supplied;supplies;supply;support;supported;supporting;suppose;supposed;suppress;supreme;sure;surely;surface;surfboard;surplus;surprise;surprised;surprises;surprising;surrender;surround;surrounded;surrounding;survey;survival;survive;susan;suspect;suspected;suspend;suspended;suspicion;suspicious;sustain;sustained;swallow;swam;swear;sweat;sweden;sweep;sweeping;sweet;sweeten;swell;swept;swift;swim;swimming;swing;switch;switches;switzerland;swum;swung;syllable;syllables;symbol;symbolic;symbolize;symbols;sympathy;symptom;synchronous;synthetic;system;systems;table;tabulate;taco;tactics;tags;tail;tailor;take;taken;takes;taking;talent;talents;tales;talk;talked;talking;tall;tame;tammy;tangible;tank;tap;tape;target;targets;task;tasks;taste;taught;tax;taxi;taxpayers;taylor;tea;teacher;teachers;teacup;team;tear;tears;tease;teaspoon;tech;technical;technically;technique;techniques;technology;teenage;teeth;telephone;television;tell;telling;tells;temper;temperature;temperatures;temple;temporarily;temporary;tempt;ten;tend;tendency;tender;tends;tennessee;tense;tension;tent;tenth;teresa;term;terminal;terminology;terms;terrible;terribly;terrify;terror;terry;test;tested;testimony;tests;texas;text;textbook;textile;texting;texture;than;thank;thanks;thanksgiving;that;thats;thaw;the;theater;theatrical;thee;theft;their;theirs;them;themselves;then;theology;theorem;theoretical;theories;theory;therapy;there;thereafter;thereby;therefore;theres;theresa;these;they;theyre;thickness;thief;thin;thing;things;think;thinking;thinks;third;thirst;thirsty;thirteen;thirty;this;thomas;thorough;thoroughly;those;thou;though;thought;thoughts;thousand;thousands;thread;threat;threaten;threatened;threatening;three;threw;thrilled;thrive;throat;through;throughout;throw;thrown;thrust;thumb;thunder;thunderstorm;thursday;thus;thy;tick;ticket;tickle;tide;tidy;tie;tied;tiffany;tight;tighten;tightly;tile;till;time;times;timothy;tin;tiny;tip;tire;tired;tissue;title;to;toast;today;todays;toe;toes;together;told;tolerance;tolerant;tolerate;tommy;tomorrow;tone;tongue;tonight;tons;too;took;tool;tools;tooth;toothache;toothbrush;toothpaste;top;topic;tore;torn;torture;tossed;total;totally;touch;touchdown;touched;tour;tournament;tow;toward;towards;towel;tower;town;towns;toy;trace;traces;track;tracks;tractor;trade;trademark;traders;trading;tradition;traditional;traffic;tragedies;tragedy;tragic;trail;train;trained;training;trains;trait;tranquil;transact;transaction;transcribe;transfer;transferred;transform;transformation;transformed;transition;translate;translator;transmit;transparent;transport;transportation;trap;travel;traveled;traveling;travels;tray;tread;treasure;treasury;treat;treated;treaty;tree;trek;tremble;trembling;trend;trends;trial;trials;triangle;tribe;tribes;tribute;trick;tricks;tried;tries;trim;trip;triumph;trivial;troops;tropical;trouble;troubled;troubles;troubleshoot;truck;true;truly;trunk;trust;truth;try;trying;tsunami;tube;tubes;tuesday;tug;tumble;tumbled;tune;turkey;turn;turned;turning;turnout;turns;tutor;tv;tweet;twelve;twentieth;twenty;twice;twist;twitter;two;tyler;type;types;typical;ugly;ultimate;ultimately;umbrella;unable;uncertain;uncle;unclean;unconscious;under;undergo;underlie;underline;underlying;underneath;understand;understanding;understood;undertake;undeveloped;undo;undoing;undoubtedly;undress;unduly;uneasy;unemployment;unexpected;unexpectedly;unfasten;unfold;unfolding;unfortunately;unhappy;uniform;unify;union;unions;unit;unite;united;units;unity;universal;universe;universities;university;unknown;unless;unlike;unlikely;unlock;unnecessary;unpack;unrelated;unreliable;unscramble;untidy;until;unto;unusual;up;update;updated;upgrade;uphold;upon;upper;upright;upset;upstairs;upsurge;uptight;upward;upwards;urban;urge;urged;urgent;urging;us;usage;use;used;useful;user;users;uses;using;usual;usually;utility;utilize;utter;utterly;vacation;vague;vain;valid;valley;valleys;valuable;value;valued;values;van;vanish;vapor;vapour;variable;variables;variation;variations;varied;varieties;variety;various;vary;varying;vast;ve;vegetable;vegetables;vehicle;vehicles;vein;velocity;venezuela;venture;verb;verbal;verbs;verdict;verify;vermont;version;versus;vertical;very;vessel;vessels;veteran;vex;via;viable;vibrate;vibration;vice;victims;victoria;victory;video;view;viewed;viewing;views;vigorous;village;villages;vincent;vineyard;vintage;violate;violence;violent;virgin;virginia;virtual;virtually;virtue;virus;viscous;visible;vision;visit;visited;visiting;visitor;visual;vital;vivid;vogue;voice;voices;volt;volume;volumes;voluntary;voted;voter;voters;votes;voting;vowel;voyage;wage;wages;wagon;wagons;wail;waist;waistline;wait;waited;waiter;waiting;wake;walk;walked;walking;walks;wall;wallpaper;walls;walter;wander;want;wanted;war;warehouse;warfare;warm;warmth;warn;warning;warrant;wars;was;wash;washing;wasn;wasnt;waste;wasteful;watch;watched;watching;water;watered;waters;wave;waved;waves;wax;way;wayne;ways;we;weak;weaken;wealth;wealthy;weapon;weapons;wear;wearing;weary;weather;weave;web;webpage;website;wed;wednesday;weed;weeds;week;weekday;weekly;weeks;weep;weigh;weight;welcome;well;wend;went;were;weren;werent;west;western;wet;weve;whale;what;whatever;whats;wheat;wheel;wheels;when;whenever;where;whereas;whereby;whichever;while;whine;whip;whirl;whirlpool;whisky;whisper;whistle;white;whiten;whither;who;whole;wholly;whom;whose;why;wicked;wide;widely;widow;widower;width;wife;wild;wildlife;wildly;will;william;willie;win;wind;window;windows;winds;wine;wing;wink;winning;winter;wipe;wire;wires;wiring;wisdom;wise;wish;wishes;wit;with;withdraw;withhold;without;withstand;wobble;woes;woke;woken;wolf;woman;won;wonder;wondering;wont;wood;wooden;woods;wool;word;words;wore;work;worked;worker;workers;working;works;workshop;world;worlds;worm;worn;worried;worrying;worse;worship;worst;worth;would;wouldn;wouldnt;wound;wounded;wreck;wrestle;wright;wring;wrist;write;writer;writers;writing;yard;yards;yawn;yeah;year;years;yell;yellow;yes;yet;york;you;youd;youll;young;youngest;youre;yours;zachary;zero;zip;zone;th;zoo;deed;feed;edge;heed;idea;kick;like;mill;nine;once;pope;rope;spin;trot;utah;vote;wrap;your;zoom;added;raced;fence;wedge;teach;which;juice;thick;yield;theme;widen;women;wiped;quick;wrong;zones;wrote;youth;youve;worry;sixty;crazy;pizza;canada;decade;tended;office;sewage;washed;wished;reject;weaker;yelled;victim;within;zoomed;utopia;unique;wrongs;writes;worthy;vacuum;anyway;alabama;tobacco;radical;weekend;welfare;wedding;whether;wriggle;subject;yankees;willing;vietnam;wyoming;younger;wrapped;squeeze;written;witness;youtube;database;capacity;standard;wondered;surfaces;teaching;wherever;yielding;subjects;weakness;wireless;whomever;unwanted;yourself;synopsis;requires;visitors;trustees;available;practical;succeeded;yesterday;waterfall;suggested;whispered;worldwide;judgments;livestock;wonderful;treatment;wisconsin;youngster;uppermost;quarterly;territory;ambassador;vocabulary;scoreboard;widespread;sufficient;strategies;tightening;washington;adjustment;skyscraper;unemployed;tremendous;volunteers;yourselves;structural;substitute;spectacular;unscrambled;unscrambler;unconfirmed;underground;sympathetic;transmitted;conjunction;supermarket;translation;superimpose;unfortunate;opportunity;restructure;unsuccessful";
  const wordlistArray = wordlist.split(";");
  const wordlistSet = new Set(wordlistArray);
  const anagrams = new Map();

  const flipTable = {
    a: "\u0250", b: "q", c: "\u0254", d: "p", e: "\u01DD", f: "\u025F", g: "\u0183",
    h: "\u0265", i: "\u0131", j: "\u027E", k: "\u029E", l: "\u05DF", m: "\u026F",
    n: "u", r: "\u0279", t: "\u0287", v: "\u028C", w: "\u028D", y: "\u028E",
    ".": "\u02D9", "[": "]", "(": ")", "{": "}", "?": "\xBF", "!": "\xA1", "'": ",",
    "<": ">", _: "\u203E", '"': "\u201E", "\\": "\\", ";": "\u061B",
    "\u203F": "\u2040", "\u2045": "\u2046", "\u2234": "\u2235"
  };
  for (const k in flipTable) {
    if (!flipTable[flipTable[k]]) {
      flipTable[flipTable[k]] = k;
    }
  }

  const b64chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=";

  function str4ToLong(s) {
    let v = 0;
    for (let i = 0; i < 4; i++) {
      v |= (s.charCodeAt(i) || 0) << (8 * i);
    }
    return isNaN(v) ? 0 : v;
  }

  function longToStr4(v) {
    return String.fromCharCode(v & 255, (v >> 8) & 255, (v >> 16) & 255, (v >> 24) & 255);
  }

  function escCtrlCh(str) {
    return str.replace(/[\0\t\n\v\f\r\xa0'"!]/g, c => "!" + c.charCodeAt(0) + "!");
  }

  function unescCtrlCh(str) {
    return str.replace(/!\d+!/g, m => String.fromCharCode(parseInt(m.slice(1, -1), 10)));
  }

  function teaCode(v, k) {
    let y = v[0], z = v[1];
    let sum = 0;
    const delta = 2654435769;
    const n = 32;
    for (let i = 0; i < n; i++) {
      y = (y + (((z << 4) ^ (z >>> 5)) + z ^ (sum + k[sum & 3]))) | 0;
      sum = (sum + delta) | 0;
      z = (z + (((y << 4) ^ (y >>> 5)) + y ^ (sum + k[(sum >>> 11) & 3]))) | 0;
    }
    v[0] = y;
    v[1] = z;
  }

  function teaDecode(v, k) {
    let y = v[0], z = v[1];
    const delta = 2654435769;
    const n = 32;
    let sum = (delta * n) | 0;
    for (let i = 0; i < n; i++) {
      z = (z - (((y << 4) ^ (y >>> 5)) + y ^ (sum + k[(sum >>> 11) & 3]))) | 0;
      sum = (sum - delta) | 0;
      y = (y - (((z << 4) ^ (z >>> 5)) + z ^ (sum + k[sum & 3]))) | 0;
    }
    v[0] = y;
    v[1] = z;
  }

  function padZero(num, len) {
    let s = String(num);
    while (s.length < len) s = "0" + s;
    return s;
  }

  /*---- Royal Mail Mailmark 4-State Tables & Encoder ----*/
  const MM_SET_A = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const MM_SET_L = "ABDEFGHJLNPQRSTUWXYZ";
  const MM_SET_N = "0123456789";

  const MM_POSTCODE_FORMAT = [
    ['A','N','A','N','L','L','N','L',' '],
    ['A','A','N','N','L','L','N','L',' '],
    ['A','A','N','N','N','L','L','N','L'],
    ['A','A','N','A','N','L','L','N','L'],
    ['A','N','N','L','L','N','L',' ',' '],
    ['A','N','N','N','L','L','N','L',' ']
  ];

  const MM_DATA_SYMBOL_ODD = [
    0x01, 0x02, 0x04, 0x07, 0x08, 0x0B, 0x0D, 0x0E, 0x10, 0x13, 0x15, 0x16,
    0x19, 0x1A, 0x1C, 0x1F, 0x20, 0x23, 0x25, 0x26, 0x29, 0x2A, 0x2C, 0x2F,
    0x31, 0x32, 0x34, 0x37, 0x38, 0x3B, 0x3D, 0x3E
  ];

  const MM_DATA_SYMBOL_EVEN = [
    0x03, 0x05, 0x06, 0x09, 0x0A, 0x0C, 0x0F, 0x11, 0x12, 0x14, 0x17, 0x18,
    0x1B, 0x1D, 0x1E, 0x21, 0x22, 0x24, 0x27, 0x28, 0x2B, 0x2D, 0x2E, 0x30,
    0x33, 0x35, 0x36, 0x39, 0x3A, 0x3C
  ];

  const MM_EXTENDER_GROUP_C = [
    3, 5, 7, 11, 13, 14, 16, 17, 19, 0, 1, 2, 4, 6, 8, 9, 10, 12, 15, 18, 20, 21
  ];

  const MM_EXTENDER_GROUP_L = [
    2, 5, 7, 8, 13, 14, 15, 16, 21, 22, 23, 0, 1, 3, 4, 6, 9, 10, 11, 12, 17, 18, 19, 20, 24, 25
  ];

  const MM_GF_ALOG = new Array(31);
  const MM_GF_LOG = new Array(32);
  let mm_p = 1;
  for (let i = 0; i < 31; i++) {
    MM_GF_ALOG[i] = mm_p;
    MM_GF_LOG[mm_p] = i;
    mm_p <<= 1;
    if (mm_p & 32) mm_p ^= 0x25;
  }

  function mm_rs_init_code(nsym, index = 1) {
    const rspoly = new Array(nsym + 1).fill(0);
    rspoly[0] = 1;
    for (let i = 1; i <= nsym; i++) {
      rspoly[i] = 1;
      for (let k = i - 1; k > 0; k--) {
        if (rspoly[k]) {
          rspoly[k] = MM_GF_ALOG[(MM_GF_LOG[rspoly[k]] + index) % 31];
        }
        rspoly[k] ^= rspoly[k - 1];
      }
      rspoly[0] = MM_GF_ALOG[(MM_GF_LOG[rspoly[0]] + index) % 31];
      index++;
    }
    return rspoly;
  }

  function mm_rs_encode(data, nsym, rspoly) {
    const res = new Array(nsym).fill(0);
    for (let i = 0; i < data.length; i++) {
      const m = res[nsym - 1] ^ data[i];
      if (m) {
        const log_m = MM_GF_LOG[m];
        for (let k = nsym - 1; k > 0; k--) {
          if (rspoly[k]) {
            res[k] = res[k - 1] ^ MM_GF_ALOG[(log_m + MM_GF_LOG[rspoly[k]]) % 31];
          } else {
            res[k] = res[k - 1];
          }
        }
        res[0] = MM_GF_ALOG[(log_m + MM_GF_LOG[rspoly[0]]) % 31];
      } else {
        for (let k = nsym - 1; k > 0; k--) {
          res[k] = res[k - 1];
        }
        res[0] = 0;
      }
    }
    return res;
  }

  function verifyMailmarkPostcode(postcode) {
    if (postcode === 'XY11     ') return { type: 7, valid: true };
    let type;
    if (postcode[7] === ' ') {
      type = 5;
    } else if (postcode[8] === ' ') {
      if (/\d/.test(postcode[1])) {
        type = /\d/.test(postcode[2]) ? 6 : 1;
      } else {
        type = 2;
      }
    } else {
      type = /\d/.test(postcode[3]) ? 3 : 4;
    }

    const pattern = MM_POSTCODE_FORMAT[type - 1];
    for (let i = 0; i < 9; i++) {
      const ch = postcode[i];
      const pat = pattern[i];
      if (pat === 'A' && !MM_SET_A.includes(ch)) return { valid: false };
      if (pat === 'L' && !MM_SET_L.includes(ch)) return { valid: false };
      if (pat === 'N' && !MM_SET_N.includes(ch)) return { valid: false };
      if (pat === ' ' && ch !== ' ') return { valid: false };
    }
    return { type, valid: true };
  }

  function encodeMailmark4State(input) {
    let raw = String(input != null ? input : '').trim();
    if (!raw) return { error: 'Royal Mail Mailmark 4-state input cannot be empty' };

    // Check if input is a direct 66-character or 78-character DAFT string
    if ((raw.length === 66 || raw.length === 78) && /^[FADTfadt]+$/.test(raw)) {
      const bars = raw.toUpperCase();
      return {
        bars,
        totalBars: bars.length,
        variant: bars.length === 66 ? 'C' : 'L',
        text: bars
      };
    }

    let text = raw.toUpperCase();
    if (text.length === 13) {
      text = text + 'XY11     ';
    } else if (text.length === 17 && /^\d{6}\d{8}/.test(text.substring(3, 17))) {
      text = text + 'XY11     ';
    }

    let isC = false;
    if (text.length <= 22) {
      text = text.padEnd(22, ' ');
      isC = true;
    } else if (text.length <= 26) {
      text = text.padEnd(26, ' ');
      isC = false;
    } else {
      return { error: `Royal Mail Mailmark 4-state input too long (expected 22 chars for Barcode C or 26 chars for Barcode L, got ${text.length})` };
    }

    const formatVal = parseInt(text[0], 10);
    if (isNaN(formatVal) || formatVal < 0 || formatVal > 4) {
      return { error: `Invalid Format character "${text[0]}" (must be 0-4)` };
    }

    const version_id = parseInt(text[1], 10) - 1;
    if (isNaN(version_id) || version_id < 0 || version_id > 3) {
      return { error: `Invalid Version ID "${text[1]}" (must be 1-4)` };
    }

    const mail_class = text[2];
    let classVal;
    if (mail_class >= '0' && mail_class <= '9') {
      classVal = parseInt(mail_class, 10);
    } else if (mail_class >= 'A' && mail_class <= 'E') {
      classVal = mail_class.charCodeAt(0) - 55;
    } else {
      return { error: `Invalid Class "${mail_class}" (must be 0-9 or A-E)` };
    }

    const scidLen = isC ? 2 : 6;
    const scidStr = text.substring(3, 3 + scidLen);
    if (!/^\d+$/.test(scidStr)) {
      return { error: `Supply Chain ID must be ${scidLen} numeric digits (got "${scidStr}")` };
    }
    const supply_chain_id = BigInt(scidStr);

    const itemIdStr = text.substring(3 + scidLen, 3 + scidLen + 8);
    if (!/^\d+$/.test(itemIdStr)) {
      return { error: `Item ID must be 8 numeric digits (got "${itemIdStr}")` };
    }
    const item_id = BigInt(itemIdStr);

    const postcode = text.substring(text.length - 9);
    const pcCheck = verifyMailmarkPostcode(postcode);
    if (!pcCheck.valid) {
      return { error: `Invalid UK Postcode / DPS "${postcode.trimEnd()}" for Mailmark 4-state` };
    }

    let dest_postcode = 0n;
    if (pcCheck.type !== 7) {
      const pattern = MM_POSTCODE_FORMAT[pcCheck.type - 1];
      let b = 0n;
      for (let i = 0; i < 9; i++) {
        const ch = postcode[i];
        const p = pattern[i];
        if (p === 'A') b = b * 26n + BigInt(MM_SET_A.indexOf(ch));
        else if (p === 'L') b = b * 20n + BigInt(MM_SET_L.indexOf(ch));
        else if (p === 'N') b = b * 10n + BigInt(MM_SET_N.indexOf(ch));
      }
      dest_postcode = b;
      if (pcCheck.type === 1) dest_postcode += 1n;
      else if (pcCheck.type === 2) dest_postcode += 1n + 5408000000n;
      else if (pcCheck.type === 3) dest_postcode += 1n + 5408000000n + 5408000000n;
      else if (pcCheck.type === 4) dest_postcode += 1n + 5408000000n + 5408000000n + 54080000000n;
      else if (pcCheck.type === 5) dest_postcode += 1n + 5408000000n + 5408000000n + 54080000000n + 140608000000n;
      else if (pcCheck.type === 6) dest_postcode += 1n + 5408000000n + 5408000000n + 54080000000n + 140608000000n + 208000000n;
    }

    let cdv = dest_postcode;
    cdv = cdv * 100000000n + item_id;
    cdv = isC ? (cdv * 100n + supply_chain_id) : (cdv * 1000000n + supply_chain_id);
    cdv = cdv * 15n + BigInt(classVal);
    cdv = cdv * 5n + BigInt(formatVal);
    cdv = cdv * 4n + BigInt(version_id);

    const length = isC ? 22 : 26;
    const data_top = isC ? 15 : 18;
    const data_step = isC ? 8 : 10;
    const check_count = isC ? 6 : 7;

    const data = new Array(length).fill(0);
    for (let j = data_top; j >= data_step + 1; j--) {
      data[j] = Number(cdv % 32n);
      cdv /= 32n;
    }
    for (let j = data_step; j >= 0; j--) {
      data[j] = Number(cdv % 30n);
      cdv /= 30n;
    }

    const rspoly = mm_rs_init_code(check_count, 1);
    const check = mm_rs_encode(data.slice(0, data_top + 1), check_count, rspoly);
    for (let i = 0; i < check_count; i++) {
      data[data_top + 1 + i] = check[i];
    }

    for (let i = 0; i <= data_step; i++) {
      data[i] = MM_DATA_SYMBOL_EVEN[data[i]];
    }
    for (let i = data_step + 1; i < data_top + 1 + check_count; i++) {
      data[i] = MM_DATA_SYMBOL_ODD[data[i]];
    }

    const extender = new Array(length).fill(0);
    const extender_group = isC ? MM_EXTENDER_GROUP_C : MM_EXTENDER_GROUP_L;
    for (let i = 0; i < length; i++) {
      extender[extender_group[i]] = data[i];
    }

    let bars = '';
    for (let i = 0; i < length; i++) {
      let ext = extender[i];
      for (let j = 0; j < 3; j++) {
        switch (ext & 0x24) {
          case 0x24:
            bars += 'F';
            break;
          case 0x20:
            bars += (i % 2) ? 'D' : 'A';
            break;
          case 0x04:
            bars += (i % 2) ? 'A' : 'D';
            break;
          default:
            bars += 'T';
            break;
        }
        ext = (ext << 1) & 0xff;
      }
    }

    return {
      bars,
      totalBars: bars.length,
      variant: isC ? 'C' : 'L',
      text
    };
  }

const SBCS_TABLES = {
    "WINDOWS-1252": "\u20ac\ufffd\u201a\u0192\u201e\u2026\u2020\u2021\u02c6\u2030\u0160\u2039\u0152\ufffd\u017d\ufffd\ufffd\u2018\u2019\u201c\u201d\u2022\u2013\u2014\u02dc\u2122\u0161\u203a\u0153\ufffd\u017e\u0178\u00a0\u00a1\u00a2\u00a3\u00a4\u00a5\u00a6\u00a7\u00a8\u00a9\u00aa\u00ab\u00ac\u00ad\u00ae\u00af\u00b0\u00b1\u00b2\u00b3\u00b4\u00b5\u00b6\u00b7\u00b8\u00b9\u00ba\u00bb\u00bc\u00bd\u00be\u00bf\u00c0\u00c1\u00c2\u00c3\u00c4\u00c5\u00c6\u00c7\u00c8\u00c9\u00ca\u00cb\u00cc\u00cd\u00ce\u00cf\u00d0\u00d1\u00d2\u00d3\u00d4\u00d5\u00d6\u00d7\u00d8\u00d9\u00da\u00db\u00dc\u00dd\u00de\u00df\u00e0\u00e1\u00e2\u00e3\u00e4\u00e5\u00e6\u00e7\u00e8\u00e9\u00ea\u00eb\u00ec\u00ed\u00ee\u00ef\u00f0\u00f1\u00f2\u00f3\u00f4\u00f5\u00f6\u00f7\u00f8\u00f9\u00fa\u00fb\u00fc\u00fd\u00fe\u00ff",
    "WINDOWS-1250": "\u20ac\ufffd\u201a\ufffd\u201e\u2026\u2020\u2021\ufffd\u2030\u0160\u2039\u015a\u0164\u017d\u0179\ufffd\u2018\u2019\u201c\u201d\u2022\u2013\u2014\ufffd\u2122\u0161\u203a\u015b\u0165\u017e\u017a\u00a0\u02c7\u02d8\u0141\u00a4\u0104\u00a6\u00a7\u00a8\u00a9\u015e\u00ab\u00ac\u00ad\u00ae\u017b\u00b0\u00b1\u02db\u0142\u00b4\u00b5\u00b6\u00b7\u00b8\u0105\u015f\u00bb\u013d\u02dd\u013e\u017c\u0154\u00c1\u00c2\u0102\u00c4\u0139\u0106\u00c7\u010c\u00c9\u0118\u00cb\u011a\u00cd\u00ce\u010e\u0110\u0143\u0147\u00d3\u00d4\u0150\u00d6\u00d7\u0158\u016e\u00da\u0170\u00dc\u00dd\u0162\u00df\u0155\u00e1\u00e2\u0103\u00e4\u013a\u0107\u00e7\u010d\u00e9\u0119\u00eb\u011b\u00ed\u00ee\u010f\u0111\u0144\u0148\u00f3\u00f4\u0151\u00f6\u00f7\u0159\u016f\u00fa\u0171\u00fc\u00fd\u0163\u02d9",
    "WINDOWS-1251": "\u0402\u0403\u201a\u0453\u201e\u2026\u2020\u2021\u20ac\u2030\u0409\u2039\u040a\u040c\u040b\u040f\u0452\u2018\u2019\u201c\u201d\u2022\u2013\u2014\ufffd\u2122\u0459\u203a\u045a\u045c\u045b\u045f\u00a0\u040e\u045e\u0408\u00a4\u0490\u00a6\u00a7\u0401\u00a9\u0404\u00ab\u00ac\u00ad\u00ae\u0407\u00b0\u00b1\u0406\u0456\u0491\u00b5\u00b6\u00b7\u0451\u2116\u0454\u00bb\u0458\u0405\u0455\u0457\u0410\u0411\u0412\u0413\u0414\u0415\u0416\u0417\u0418\u0419\u041a\u041b\u041c\u041d\u041e\u041f\u0420\u0421\u0422\u0423\u0424\u0425\u0426\u0427\u0428\u0429\u042a\u042b\u042c\u042d\u042e\u042f\u0430\u0431\u0432\u0433\u0434\u0435\u0436\u0437\u0438\u0439\u043a\u043b\u043c\u043d\u043e\u043f\u0440\u0441\u0442\u0443\u0444\u0445\u0446\u0447\u0448\u0449\u044a\u044b\u044c\u044d\u044e\u044f",
    "WINDOWS-1253": "\u20ac\ufffd\u201a\u0192\u201e\u2026\u2020\u2021\ufffd\u2030\ufffd\u2039\ufffd\ufffd\ufffd\ufffd\ufffd\u2018\u2019\u201c\u201d\u2022\u2013\u2014\ufffd\u2122\ufffd\u203a\ufffd\ufffd\ufffd\ufffd\u00a0\u0385\u0386\u00a3\u00a4\u00a5\u00a6\u00a7\u00a8\u00a9\ufffd\u00ab\u00ac\u00ad\u00ae\u2015\u00b0\u00b1\u00b2\u00b3\u0384\u00b5\u00b6\u00b7\u0388\u0389\u038a\u00bb\u038c\u00bd\u038e\u038f\u0390\u0391\u0392\u0393\u0394\u0395\u0396\u0397\u0398\u0399\u039a\u039b\u039c\u039d\u039e\u039f\u03a0\u03a1\ufffd\u03a3\u03a4\u03a5\u03a6\u03a7\u03a8\u03a9\u03aa\u03ab\u03ac\u03ad\u03ae\u03af\u03b0\u03b1\u03b2\u03b3\u03b4\u03b5\u03b6\u03b7\u03b8\u03b9\u03ba\u03bb\u03bc\u03bd\u03be\u03bf\u03c0\u03c1\u03c2\u03c3\u03c4\u03c5\u03c6\u03c7\u03c8\u03c9\u03ca\u03cb\u03cc\u03cd\u03ce\ufffd",
    "WINDOWS-1254": "\u20ac\ufffd\u201a\u0192\u201e\u2026\u2020\u2021\u02c6\u2030\u0160\u2039\u0152\ufffd\ufffd\ufffd\ufffd\u2018\u2019\u201c\u201d\u2022\u2013\u2014\u02dc\u2122\u0161\u203a\u0153\ufffd\ufffd\u0178\u00a0\u00a1\u00a2\u00a3\u00a4\u00a5\u00a6\u00a7\u00a8\u00a9\u00aa\u00ab\u00ac\u00ad\u00ae\u00af\u00b0\u00b1\u00b2\u00b3\u00b4\u00b5\u00b6\u00b7\u00b8\u00b9\u00ba\u00bb\u00bc\u00bd\u00be\u00bf\u00c0\u00c1\u00c2\u00c3\u00c4\u00c5\u00c6\u00c7\u00c8\u00c9\u00ca\u00cb\u00cc\u00cd\u00ce\u00cf\u011e\u00d1\u00d2\u00d3\u00d4\u00d5\u00d6\u00d7\u00d8\u00d9\u00da\u00db\u00dc\u0130\u015e\u00df\u00e0\u00e1\u00e2\u00e3\u00e4\u00e5\u00e6\u00e7\u00e8\u00e9\u00ea\u00eb\u00ec\u00ed\u00ee\u00ef\u011f\u00f1\u00f2\u00f3\u00f4\u00f5\u00f6\u00f7\u00f8\u00f9\u00fa\u00fb\u00fc\u0131\u015f\u00ff",
    "WINDOWS-1255": "\u20ac\ufffd\u201a\u0192\u201e\u2026\u2020\u2021\u02c6\u2030\ufffd\u2039\ufffd\ufffd\ufffd\ufffd\ufffd\u2018\u2019\u201c\u201d\u2022\u2013\u2014\u02dc\u2122\ufffd\u203a\ufffd\ufffd\ufffd\ufffd\u00a0\u00a1\u00a2\u00a3\u20aa\u00a5\u00a6\u00a7\u00a8\u00a9\u00d7\u00ab\u00ac\u00ad\u00ae\u00af\u00b0\u00b1\u00b2\u00b3\u00b4\u00b5\u00b6\u00b7\u00b8\u00b9\u00f7\u00bb\u00bc\u00bd\u00be\u00bf\u05b0\u05b1\u05b2\u05b3\u05b4\u05b5\u05b6\u05b7\u05b8\u05b9\ufffd\u05bb\u05bc\u05bd\u05be\u05bf\u05c0\u05c1\u05c2\u05c3\u05f0\u05f1\u05f2\u05f3\u05f4\ufffd\ufffd\ufffd\ufffd\ufffd\ufffd\ufffd\u05d0\u05d1\u05d2\u05d3\u05d4\u05d5\u05d6\u05d7\u05d8\u05d9\u05da\u05db\u05dc\u05dd\u05de\u05df\u05e0\u05e1\u05e2\u05e3\u05e4\u05e5\u05e6\u05e7\u05e8\u05e9\u05ea\ufffd\ufffd\u200e\u200f\ufffd",
    "WINDOWS-1256": "\u20ac\u067e\u201a\u0192\u201e\u2026\u2020\u2021\u02c6\u2030\u0679\u2039\u0152\u0686\u0698\u0688\u06af\u2018\u2019\u201c\u201d\u2022\u2013\u2014\u06a9\u2122\u0691\u203a\u0153\u200c\u200d\u06ba\u00a0\u060c\u00a2\u00a3\u00a4\u00a5\u00a6\u00a7\u00a8\u00a9\u06be\u00ab\u00ac\u00ad\u00ae\u00af\u00b0\u00b1\u00b2\u00b3\u00b4\u00b5\u00b6\u00b7\u00b8\u00b9\u061b\u00bb\u00bc\u00bd\u00be\u061f\u06c1\u0621\u0622\u0623\u0624\u0625\u0626\u0627\u0628\u0629\u062a\u062b\u062c\u062d\u062e\u062f\u0630\u0631\u0632\u0633\u0634\u0635\u0636\u00d7\u0637\u0638\u0639\u063a\u0640\u0641\u0642\u0643\u00e0\u0644\u00e2\u0645\u0646\u0647\u0648\u00e7\u00e8\u00e9\u00ea\u00eb\u0649\u064a\u00ee\u00ef\u064b\u064c\u064d\u064e\u00f4\u064f\u0650\u00f7\u0651\u00f9\u0652\u00fb\u00fc\u200e\u200f\u06d2",
    "WINDOWS-1257": "\u20ac\ufffd\u201a\ufffd\u201e\u2026\u2020\u2021\ufffd\u2030\ufffd\u2039\ufffd\u00a8\u02c7\u00b8\ufffd\u2018\u2019\u201c\u201d\u2022\u2013\u2014\ufffd\u2122\ufffd\u203a\ufffd\u00af\u02db\ufffd\u00a0\ufffd\u00a2\u00a3\u00a4\ufffd\u00a6\u00a7\u00d8\u00a9\u0156\u00ab\u00ac\u00ad\u00ae\u00c6\u00b0\u00b1\u00b2\u00b3\u00b4\u00b5\u00b6\u00b7\u00f8\u00b9\u0157\u00bb\u00bc\u00bd\u00be\u00e6\u0104\u012e\u0100\u0106\u00c4\u00c5\u0118\u0112\u010c\u00c9\u0179\u0116\u0122\u0136\u012a\u013b\u0160\u0143\u0145\u00d3\u014c\u00d5\u00d6\u00d7\u0172\u0141\u015a\u016a\u00dc\u017b\u017d\u00df\u0105\u012f\u0101\u0107\u00e4\u00e5\u0119\u0113\u010d\u00e9\u017a\u0117\u0123\u0137\u012b\u013c\u0161\u0144\u0146\u00f3\u014d\u00f5\u00f6\u00f7\u0173\u0142\u015b\u016b\u00fc\u017c\u017e\u02d9",
    "WINDOWS-1258": "\u20ac\ufffd\u201a\u0192\u201e\u2026\u2020\u2021\u02c6\u2030\ufffd\u2039\u0152\ufffd\ufffd\ufffd\ufffd\u2018\u2019\u201c\u201d\u2022\u2013\u2014\u02dc\u2122\ufffd\u203a\u0153\ufffd\ufffd\u0178\u00a0\u00a1\u00a2\u00a3\u00a4\u00a5\u00a6\u00a7\u00a8\u00a9\u00aa\u00ab\u00ac\u00ad\u00ae\u00af\u00b0\u00b1\u00b2\u00b3\u00b4\u00b5\u00b6\u00b7\u00b8\u00b9\u00ba\u00bb\u00bc\u00bd\u00be\u00bf\u00c0\u00c1\u00c2\u0102\u00c4\u00c5\u00c6\u00c7\u00c8\u00c9\u00ca\u00cb\u0300\u00cd\u00ce\u00cf\u0110\u00d1\u0309\u00d3\u00d4\u01a0\u00d6\u00d7\u00d8\u00d9\u00da\u00db\u00dc\u01af\u0303\u00df\u00e0\u00e1\u00e2\u0103\u00e4\u00e5\u00e6\u00e7\u00e8\u00e9\u00ea\u00eb\u0301\u00ed\u00ee\u00ef\u0111\u00f1\u0323\u00f3\u00f4\u01a1\u00f6\u00f7\u00f8\u00f9\u00fa\u00fb\u00fc\u01b0\u20ab\u00ff",
    "WINDOWS-874": "\u20ac\ufffd\ufffd\ufffd\ufffd\u2026\ufffd\ufffd\ufffd\ufffd\ufffd\ufffd\ufffd\ufffd\ufffd\ufffd\ufffd\u2018\u2019\u201c\u201d\u2022\u2013\u2014\ufffd\ufffd\ufffd\ufffd\ufffd\ufffd\ufffd\ufffd\u00a0\u0e01\u0e02\u0e03\u0e04\u0e05\u0e06\u0e07\u0e08\u0e09\u0e0a\u0e0b\u0e0c\u0e0d\u0e0e\u0e0f\u0e10\u0e11\u0e12\u0e13\u0e14\u0e15\u0e16\u0e17\u0e18\u0e19\u0e1a\u0e1b\u0e1c\u0e1d\u0e1e\u0e1f\u0e20\u0e21\u0e22\u0e23\u0e24\u0e25\u0e26\u0e27\u0e28\u0e29\u0e2a\u0e2b\u0e2c\u0e2d\u0e2e\u0e2f\u0e30\u0e31\u0e32\u0e33\u0e34\u0e35\u0e36\u0e37\u0e38\u0e39\u0e3a\ufffd\ufffd\ufffd\ufffd\u0e3f\u0e40\u0e41\u0e42\u0e43\u0e44\u0e45\u0e46\u0e47\u0e48\u0e49\u0e4a\u0e4b\u0e4c\u0e4d\u0e4e\u0e4f\u0e50\u0e51\u0e52\u0e53\u0e54\u0e55\u0e56\u0e57\u0e58\u0e59\u0e5a\u0e5b\ufffd\ufffd\ufffd\ufffd",
    "ISO-8859-1": "\u0080\u0081\u0082\u0083\u0084\u0085\u0086\u0087\u0088\u0089\u008a\u008b\u008c\u008d\u008e\u008f\u0090\u0091\u0092\u0093\u0094\u0095\u0096\u0097\u0098\u0099\u009a\u009b\u009c\u009d\u009e\u009f\u00a0\u00a1\u00a2\u00a3\u00a4\u00a5\u00a6\u00a7\u00a8\u00a9\u00aa\u00ab\u00ac\u00ad\u00ae\u00af\u00b0\u00b1\u00b2\u00b3\u00b4\u00b5\u00b6\u00b7\u00b8\u00b9\u00ba\u00bb\u00bc\u00bd\u00be\u00bf\u00c0\u00c1\u00c2\u00c3\u00c4\u00c5\u00c6\u00c7\u00c8\u00c9\u00ca\u00cb\u00cc\u00cd\u00ce\u00cf\u00d0\u00d1\u00d2\u00d3\u00d4\u00d5\u00d6\u00d7\u00d8\u00d9\u00da\u00db\u00dc\u00dd\u00de\u00df\u00e0\u00e1\u00e2\u00e3\u00e4\u00e5\u00e6\u00e7\u00e8\u00e9\u00ea\u00eb\u00ec\u00ed\u00ee\u00ef\u00f0\u00f1\u00f2\u00f3\u00f4\u00f5\u00f6\u00f7\u00f8\u00f9\u00fa\u00fb\u00fc\u00fd\u00fe\u00ff",
    "ISO-8859-2": "\u0080\u0081\u0082\u0083\u0084\u0085\u0086\u0087\u0088\u0089\u008a\u008b\u008c\u008d\u008e\u008f\u0090\u0091\u0092\u0093\u0094\u0095\u0096\u0097\u0098\u0099\u009a\u009b\u009c\u009d\u009e\u009f\u00a0\u0104\u02d8\u0141\u00a4\u013d\u015a\u00a7\u00a8\u0160\u015e\u0164\u0179\u00ad\u017d\u017b\u00b0\u0105\u02db\u0142\u00b4\u013e\u015b\u02c7\u00b8\u0161\u015f\u0165\u017a\u02dd\u017e\u017c\u0154\u00c1\u00c2\u0102\u00c4\u0139\u0106\u00c7\u010c\u00c9\u0118\u00cb\u011a\u00cd\u00ce\u010e\u0110\u0143\u0147\u00d3\u00d4\u0150\u00d6\u00d7\u0158\u016e\u00da\u0170\u00dc\u00dd\u0162\u00df\u0155\u00e1\u00e2\u0103\u00e4\u013a\u0107\u00e7\u010d\u00e9\u0119\u00eb\u011b\u00ed\u00ee\u010f\u0111\u0144\u0148\u00f3\u00f4\u0151\u00f6\u00f7\u0159\u016f\u00fa\u0171\u00fc\u00fd\u0163\u02d9",
    "ISO-8859-3": "\u0080\u0081\u0082\u0083\u0084\u0085\u0086\u0087\u0088\u0089\u008a\u008b\u008c\u008d\u008e\u008f\u0090\u0091\u0092\u0093\u0094\u0095\u0096\u0097\u0098\u0099\u009a\u009b\u009c\u009d\u009e\u009f\u00a0\u0126\u02d8\u00a3\u00a4\ufffd\u0124\u00a7\u00a8\u0130\u015e\u011e\u0134\u00ad\ufffd\u017b\u00b0\u0127\u00b2\u00b3\u00b4\u00b5\u0125\u00b7\u00b8\u0131\u015f\u011f\u0135\u00bd\ufffd\u017c\u00c0\u00c1\u00c2\ufffd\u00c4\u010a\u0108\u00c7\u00c8\u00c9\u00ca\u00cb\u00cc\u00cd\u00ce\u00cf\ufffd\u00d1\u00d2\u00d3\u00d4\u0120\u00d6\u00d7\u011c\u00d9\u00da\u00db\u00dc\u016c\u015c\u00df\u00e0\u00e1\u00e2\ufffd\u00e4\u010b\u0109\u00e7\u00e8\u00e9\u00ea\u00eb\u00ec\u00ed\u00ee\u00ef\ufffd\u00f1\u00f2\u00f3\u00f4\u0121\u00f6\u00f7\u011d\u00f9\u00fa\u00fb\u00fc\u016d\u015d\u02d9",
    "ISO-8859-4": "\u0080\u0081\u0082\u0083\u0084\u0085\u0086\u0087\u0088\u0089\u008a\u008b\u008c\u008d\u008e\u008f\u0090\u0091\u0092\u0093\u0094\u0095\u0096\u0097\u0098\u0099\u009a\u009b\u009c\u009d\u009e\u009f\u00a0\u0104\u0138\u0156\u00a4\u0128\u013b\u00a7\u00a8\u0160\u0112\u0122\u0166\u00ad\u017d\u00af\u00b0\u0105\u02db\u0157\u00b4\u0129\u013c\u02c7\u00b8\u0161\u0113\u0123\u0167\u014a\u017e\u014b\u0100\u00c1\u00c2\u00c3\u00c4\u00c5\u00c6\u012e\u010c\u00c9\u0118\u00cb\u0116\u00cd\u00ce\u012a\u0110\u0145\u014c\u0136\u00d4\u00d5\u00d6\u00d7\u00d8\u0172\u00da\u00db\u00dc\u0168\u016a\u00df\u0101\u00e1\u00e2\u00e3\u00e4\u00e5\u00e6\u012f\u010d\u00e9\u0119\u00eb\u0117\u00ed\u00ee\u012b\u0111\u0146\u014d\u0137\u00f4\u00f5\u00f6\u00f7\u00f8\u0173\u00fa\u00fb\u00fc\u0169\u016b\u02d9",
    "ISO-8859-5": "\u0080\u0081\u0082\u0083\u0084\u0085\u0086\u0087\u0088\u0089\u008a\u008b\u008c\u008d\u008e\u008f\u0090\u0091\u0092\u0093\u0094\u0095\u0096\u0097\u0098\u0099\u009a\u009b\u009c\u009d\u009e\u009f\u00a0\u0401\u0402\u0403\u0404\u0405\u0406\u0407\u0408\u0409\u040a\u040b\u040c\u00ad\u040e\u040f\u0410\u0411\u0412\u0413\u0414\u0415\u0416\u0417\u0418\u0419\u041a\u041b\u041c\u041d\u041e\u041f\u0420\u0421\u0422\u0423\u0424\u0425\u0426\u0427\u0428\u0429\u042a\u042b\u042c\u042d\u042e\u042f\u0430\u0431\u0432\u0433\u0434\u0435\u0436\u0437\u0438\u0439\u043a\u043b\u043c\u043d\u043e\u043f\u0440\u0441\u0442\u0443\u0444\u0445\u0446\u0447\u0448\u0449\u044a\u044b\u044c\u044d\u044e\u044f\u2116\u0451\u0452\u0453\u0454\u0455\u0456\u0457\u0458\u0459\u045a\u045b\u045c\u00a7\u045e\u045f",
    "ISO-8859-6": "\u0080\u0081\u0082\u0083\u0084\u0085\u0086\u0087\u0088\u0089\u008a\u008b\u008c\u008d\u008e\u008f\u0090\u0091\u0092\u0093\u0094\u0095\u0096\u0097\u0098\u0099\u009a\u009b\u009c\u009d\u009e\u009f\u00a0\ufffd\ufffd\ufffd\u00a4\ufffd\ufffd\ufffd\ufffd\ufffd\ufffd\ufffd\u060c\u00ad\ufffd\ufffd\ufffd\ufffd\ufffd\ufffd\ufffd\ufffd\ufffd\ufffd\ufffd\ufffd\ufffd\u061b\ufffd\ufffd\ufffd\u061f\ufffd\u0621\u0622\u0623\u0624\u0625\u0626\u0627\u0628\u0629\u062a\u062b\u062c\u062d\u062e\u062f\u0630\u0631\u0632\u0633\u0634\u0635\u0636\u0637\u0638\u0639\u063a\ufffd\ufffd\ufffd\ufffd\ufffd\u0640\u0641\u0642\u0643\u0644\u0645\u0646\u0647\u0648\u0649\u064a\u064b\u064c\u064d\u064e\u064f\u0650\u0651\u0652\ufffd\ufffd\ufffd\ufffd\ufffd\ufffd\ufffd\ufffd\ufffd\ufffd\ufffd\ufffd\ufffd",
    "ISO-8859-7": "\u0080\u0081\u0082\u0083\u0084\u0085\u0086\u0087\u0088\u0089\u008a\u008b\u008c\u008d\u008e\u008f\u0090\u0091\u0092\u0093\u0094\u0095\u0096\u0097\u0098\u0099\u009a\u009b\u009c\u009d\u009e\u009f\u00a0\u2018\u2019\u00a3\u20ac\u20af\u00a6\u00a7\u00a8\u00a9\u037a\u00ab\u00ac\u00ad\ufffd\u2015\u00b0\u00b1\u00b2\u00b3\u0384\u0385\u0386\u00b7\u0388\u0389\u038a\u00bb\u038c\u00bd\u038e\u038f\u0390\u0391\u0392\u0393\u0394\u0395\u0396\u0397\u0398\u0399\u039a\u039b\u039c\u039d\u039e\u039f\u03a0\u03a1\ufffd\u03a3\u03a4\u03a5\u03a6\u03a7\u03a8\u03a9\u03aa\u03ab\u03ac\u03ad\u03ae\u03af\u03b0\u03b1\u03b2\u03b3\u03b4\u03b5\u03b6\u03b7\u03b8\u03b9\u03ba\u03bb\u03bc\u03bd\u03be\u03bf\u03c0\u03c1\u03c2\u03c3\u03c4\u03c5\u03c6\u03c7\u03c8\u03c9\u03ca\u03cb\u03cc\u03cd\u03ce\ufffd",
    "ISO-8859-8": "\u0080\u0081\u0082\u0083\u0084\u0085\u0086\u0087\u0088\u0089\u008a\u008b\u008c\u008d\u008e\u008f\u0090\u0091\u0092\u0093\u0094\u0095\u0096\u0097\u0098\u0099\u009a\u009b\u009c\u009d\u009e\u009f\u00a0\ufffd\u00a2\u00a3\u00a4\u00a5\u00a6\u00a7\u00a8\u00a9\u00d7\u00ab\u00ac\u00ad\u00ae\u00af\u00b0\u00b1\u00b2\u00b3\u00b4\u00b5\u00b6\u00b7\u00b8\u00b9\u00f7\u00bb\u00bc\u00bd\u00be\ufffd\ufffd\ufffd\ufffd\ufffd\ufffd\ufffd\ufffd\ufffd\ufffd\ufffd\ufffd\ufffd\ufffd\ufffd\ufffd\ufffd\ufffd\ufffd\ufffd\ufffd\ufffd\ufffd\ufffd\ufffd\ufffd\ufffd\ufffd\ufffd\ufffd\ufffd\ufffd\u2017\u05d0\u05d1\u05d2\u05d3\u05d4\u05d5\u05d6\u05d7\u05d8\u05d9\u05da\u05db\u05dc\u05dd\u05de\u05df\u05e0\u05e1\u05e2\u05e3\u05e4\u05e5\u05e6\u05e7\u05e8\u05e9\u05ea\ufffd\ufffd\u200e\u200f\ufffd",
    "ISO-8859-9": "\u0080\u0081\u0082\u0083\u0084\u0085\u0086\u0087\u0088\u0089\u008a\u008b\u008c\u008d\u008e\u008f\u0090\u0091\u0092\u0093\u0094\u0095\u0096\u0097\u0098\u0099\u009a\u009b\u009c\u009d\u009e\u009f\u00a0\u00a1\u00a2\u00a3\u00a4\u00a5\u00a6\u00a7\u00a8\u00a9\u00aa\u00ab\u00ac\u00ad\u00ae\u00af\u00b0\u00b1\u00b2\u00b3\u00b4\u00b5\u00b6\u00b7\u00b8\u00b9\u00ba\u00bb\u00bc\u00bd\u00be\u00bf\u00c0\u00c1\u00c2\u00c3\u00c4\u00c5\u00c6\u00c7\u00c8\u00c9\u00ca\u00cb\u00cc\u00cd\u00ce\u00cf\u011e\u00d1\u00d2\u00d3\u00d4\u00d5\u00d6\u00d7\u00d8\u00d9\u00da\u00db\u00dc\u0130\u015e\u00df\u00e0\u00e1\u00e2\u00e3\u00e4\u00e5\u00e6\u00e7\u00e8\u00e9\u00ea\u00eb\u00ec\u00ed\u00ee\u00ef\u011f\u00f1\u00f2\u00f3\u00f4\u00f5\u00f6\u00f7\u00f8\u00f9\u00fa\u00fb\u00fc\u0131\u015f\u00ff",
    "ISO-8859-10": "\u0080\u0081\u0082\u0083\u0084\u0085\u0086\u0087\u0088\u0089\u008a\u008b\u008c\u008d\u008e\u008f\u0090\u0091\u0092\u0093\u0094\u0095\u0096\u0097\u0098\u0099\u009a\u009b\u009c\u009d\u009e\u009f\u00a0\u0104\u0112\u0122\u012a\u0128\u0136\u00a7\u013b\u0110\u0160\u0166\u017d\u00ad\u016a\u014a\u00b0\u0105\u0113\u0123\u012b\u0129\u0137\u00b7\u013c\u0111\u0161\u0167\u017e\u2015\u016b\u014b\u0100\u00c1\u00c2\u00c3\u00c4\u00c5\u00c6\u012e\u010c\u00c9\u0118\u00cb\u0116\u00cd\u00ce\u00cf\u00d0\u0145\u014c\u00d3\u00d4\u00d5\u00d6\u0168\u00d8\u0172\u00da\u00db\u00dc\u00dd\u00de\u00df\u0101\u00e1\u00e2\u00e3\u00e4\u00e5\u00e6\u012f\u010d\u00e9\u0119\u00eb\u0117\u00ed\u00ee\u00ef\u00f0\u0146\u014d\u00f3\u00f4\u00f5\u00f6\u0169\u00f8\u0173\u00fa\u00fb\u00fc\u00fd\u00fe\u0138",
    "ISO-8859-11": "\u0080\u0081\u0082\u0083\u0084\u0085\u0086\u0087\u0088\u0089\u008a\u008b\u008c\u008d\u008e\u008f\u0090\u0091\u0092\u0093\u0094\u0095\u0096\u0097\u0098\u0099\u009a\u009b\u009c\u009d\u009e\u009f\u00a0\u0e01\u0e02\u0e03\u0e04\u0e05\u0e06\u0e07\u0e08\u0e09\u0e0a\u0e0b\u0e0c\u0e0d\u0e0e\u0e0f\u0e10\u0e11\u0e12\u0e13\u0e14\u0e15\u0e16\u0e17\u0e18\u0e19\u0e1a\u0e1b\u0e1c\u0e1d\u0e1e\u0e1f\u0e20\u0e21\u0e22\u0e23\u0e24\u0e25\u0e26\u0e27\u0e28\u0e29\u0e2a\u0e2b\u0e2c\u0e2d\u0e2e\u0e2f\u0e30\u0e31\u0e32\u0e33\u0e34\u0e35\u0e36\u0e37\u0e38\u0e39\u0e3a\ufffd\ufffd\ufffd\ufffd\u0e3f\u0e40\u0e41\u0e42\u0e43\u0e44\u0e45\u0e46\u0e47\u0e48\u0e49\u0e4a\u0e4b\u0e4c\u0e4d\u0e4e\u0e4f\u0e50\u0e51\u0e52\u0e53\u0e54\u0e55\u0e56\u0e57\u0e58\u0e59\u0e5a\u0e5b\ufffd\ufffd\ufffd\ufffd",
    "ISO-8859-13": "\u0080\u0081\u0082\u0083\u0084\u0085\u0086\u0087\u0088\u0089\u008a\u008b\u008c\u008d\u008e\u008f\u0090\u0091\u0092\u0093\u0094\u0095\u0096\u0097\u0098\u0099\u009a\u009b\u009c\u009d\u009e\u009f\u00a0\u201d\u00a2\u00a3\u00a4\u201e\u00a6\u00a7\u00d8\u00a9\u0156\u00ab\u00ac\u00ad\u00ae\u00c6\u00b0\u00b1\u00b2\u00b3\u201c\u00b5\u00b6\u00b7\u00f8\u00b9\u0157\u00bb\u00bc\u00bd\u00be\u00e6\u0104\u012e\u0100\u0106\u00c4\u00c5\u0118\u0112\u010c\u00c9\u0179\u0116\u0122\u0136\u012a\u013b\u0160\u0143\u0145\u00d3\u014c\u00d5\u00d6\u00d7\u0172\u0141\u015a\u016a\u00dc\u017b\u017d\u00df\u0105\u012f\u0101\u0107\u00e4\u00e5\u0119\u0113\u010d\u00e9\u017a\u0117\u0123\u0137\u012b\u013c\u0161\u0144\u0146\u00f3\u014d\u00f5\u00f6\u00f7\u0173\u0142\u015b\u016b\u00fc\u017c\u017e\u2019",
    "ISO-8859-14": "\u0080\u0081\u0082\u0083\u0084\u0085\u0086\u0087\u0088\u0089\u008a\u008b\u008c\u008d\u008e\u008f\u0090\u0091\u0092\u0093\u0094\u0095\u0096\u0097\u0098\u0099\u009a\u009b\u009c\u009d\u009e\u009f\u00a0\u1e02\u1e03\u00a3\u010a\u010b\u1e0a\u00a7\u1e80\u00a9\u1e82\u1e0b\u1ef2\u00ad\u00ae\u0178\u1e1e\u1e1f\u0120\u0121\u1e40\u1e41\u00b6\u1e56\u1e81\u1e57\u1e83\u1e60\u1ef3\u1e84\u1e85\u1e61\u00c0\u00c1\u00c2\u00c3\u00c4\u00c5\u00c6\u00c7\u00c8\u00c9\u00ca\u00cb\u00cc\u00cd\u00ce\u00cf\u0174\u00d1\u00d2\u00d3\u00d4\u00d5\u00d6\u1e6a\u00d8\u00d9\u00da\u00db\u00dc\u00dd\u0176\u00df\u00e0\u00e1\u00e2\u00e3\u00e4\u00e5\u00e6\u00e7\u00e8\u00e9\u00ea\u00eb\u00ec\u00ed\u00ee\u00ef\u0175\u00f1\u00f2\u00f3\u00f4\u00f5\u00f6\u1e6b\u00f8\u00f9\u00fa\u00fb\u00fc\u00fd\u0177\u00ff",
    "ISO-8859-15": "\u0080\u0081\u0082\u0083\u0084\u0085\u0086\u0087\u0088\u0089\u008a\u008b\u008c\u008d\u008e\u008f\u0090\u0091\u0092\u0093\u0094\u0095\u0096\u0097\u0098\u0099\u009a\u009b\u009c\u009d\u009e\u009f\u00a0\u00a1\u00a2\u00a3\u20ac\u00a5\u0160\u00a7\u0161\u00a9\u00aa\u00ab\u00ac\u00ad\u00ae\u00af\u00b0\u00b1\u00b2\u00b3\u017d\u00b5\u00b6\u00b7\u017e\u00b9\u00ba\u00bb\u0152\u0153\u0178\u00bf\u00c0\u00c1\u00c2\u00c3\u00c4\u00c5\u00c6\u00c7\u00c8\u00c9\u00ca\u00cb\u00cc\u00cd\u00ce\u00cf\u00d0\u00d1\u00d2\u00d3\u00d4\u00d5\u00d6\u00d7\u00d8\u00d9\u00da\u00db\u00dc\u00dd\u00de\u00df\u00e0\u00e1\u00e2\u00e3\u00e4\u00e5\u00e6\u00e7\u00e8\u00e9\u00ea\u00eb\u00ec\u00ed\u00ee\u00ef\u00f0\u00f1\u00f2\u00f3\u00f4\u00f5\u00f6\u00f7\u00f8\u00f9\u00fa\u00fb\u00fc\u00fd\u00fe\u00ff",
    "ISO-8859-16": "\u0080\u0081\u0082\u0083\u0084\u0085\u0086\u0087\u0088\u0089\u008a\u008b\u008c\u008d\u008e\u008f\u0090\u0091\u0092\u0093\u0094\u0095\u0096\u0097\u0098\u0099\u009a\u009b\u009c\u009d\u009e\u009f\u00a0\u0104\u0105\u0141\u20ac\u201e\u0160\u00a7\u0161\u00a9\u0218\u00ab\u0179\u00ad\u017a\u017b\u00b0\u00b1\u010c\u0142\u017d\u201d\u00b6\u00b7\u017e\u010d\u0219\u00bb\u0152\u0153\u0178\u017c\u00c0\u00c1\u00c2\u0102\u00c4\u0106\u00c6\u00c7\u00c8\u00c9\u00ca\u00cb\u00cc\u00cd\u00ce\u00cf\u0110\u0143\u00d2\u00d3\u00d4\u0150\u00d6\u015a\u0170\u00d9\u00da\u00db\u00dc\u0118\u021a\u00df\u00e0\u00e1\u00e2\u0103\u00e4\u0107\u00e6\u00e7\u00e8\u00e9\u00ea\u00eb\u00ec\u00ed\u00ee\u00ef\u0111\u0144\u00f2\u00f3\u00f4\u0151\u00f6\u015b\u0171\u00f9\u00fa\u00fb\u00fc\u0119\u021b\u00ff",
    "CP437": "\u00c7\u00fc\u00e9\u00e2\u00e4\u00e0\u00e5\u00e7\u00ea\u00eb\u00e8\u00ef\u00ee\u00ec\u00c4\u00c5\u00c9\u00e6\u00c6\u00f4\u00f6\u00f2\u00fb\u00f9\u00ff\u00d6\u00dc\u00a2\u00a3\u00a5\u20a7\u0192\u00e1\u00ed\u00f3\u00fa\u00f1\u00d1\u00aa\u00ba\u00bf\u2310\u00ac\u00bd\u00bc\u00a1\u00ab\u00bb\u2591\u2592\u2593\u2502\u2524\u2561\u2562\u2556\u2555\u2563\u2551\u2557\u255d\u255c\u255b\u2510\u2514\u2534\u252c\u251c\u2500\u253c\u255e\u255f\u255a\u2554\u2569\u2566\u2560\u2550\u256c\u2567\u2568\u2564\u2565\u2559\u2558\u2552\u2553\u256b\u256a\u2518\u250c\u2588\u2584\u258c\u2590\u2580\u03b1\u00df\u0393\u03c0\u03a3\u03c3\u00b5\u03c4\u03a6\u0398\u03a9\u03b4\u221e\u03c6\u03b5\u2229\u2261\u00b1\u2265\u2264\u2320\u2321\u00f7\u2248\u00b0\u2219\u00b7\u221a\u207f\u00b2\u25a0\u00a0",
    "CP850": "\u00c7\u00fc\u00e9\u00e2\u00e4\u00e0\u00e5\u00e7\u00ea\u00eb\u00e8\u00ef\u00ee\u00ec\u00c4\u00c5\u00c9\u00e6\u00c6\u00f4\u00f6\u00f2\u00fb\u00f9\u00ff\u00d6\u00dc\u00f8\u00a3\u00d8\u00d7\u0192\u00e1\u00ed\u00f3\u00fa\u00f1\u00d1\u00aa\u00ba\u00bf\u00ae\u00ac\u00bd\u00bc\u00a1\u00ab\u00bb\u2591\u2592\u2593\u2502\u2524\u00c1\u00c2\u00c0\u00a9\u2563\u2551\u2557\u255d\u00a2\u00a5\u2510\u2514\u2534\u252c\u251c\u2500\u253c\u00e3\u00c3\u255a\u2554\u2569\u2566\u2560\u2550\u256c\u00a4\u00f0\u00d0\u00ca\u00cb\u00c8\u0131\u00cd\u00ce\u00cf\u2518\u250c\u2588\u2584\u00a6\u00cc\u2580\u00d3\u00df\u00d4\u00d2\u00f5\u00d5\u00b5\u00fe\u00de\u00da\u00db\u00d9\u00fd\u00dd\u00af\u00b4\u00ad\u00b1\u2017\u00be\u00b6\u00a7\u00f7\u00b8\u00b0\u00a8\u00b7\u00b9\u00b3\u00b2\u25a0\u00a0",
    "CP852": "\u00c7\u00fc\u00e9\u00e2\u00e4\u016f\u0107\u00e7\u0142\u00eb\u0150\u0151\u00ee\u0179\u00c4\u0106\u00c9\u0139\u013a\u00f4\u00f6\u013d\u013e\u015a\u015b\u00d6\u00dc\u0164\u0165\u0141\u00d7\u010d\u00e1\u00ed\u00f3\u00fa\u0104\u0105\u017d\u017e\u0118\u0119\u00ac\u017a\u010c\u015f\u00ab\u00bb\u2591\u2592\u2593\u2502\u2524\u00c1\u00c2\u011a\u015e\u2563\u2551\u2557\u255d\u017b\u017c\u2510\u2514\u2534\u252c\u251c\u2500\u253c\u0102\u0103\u255a\u2554\u2569\u2566\u2560\u2550\u256c\u00a4\u0111\u0110\u010e\u00cb\u010f\u0147\u00cd\u00ce\u011b\u2518\u250c\u2588\u2584\u0162\u016e\u2580\u00d3\u00df\u00d4\u0143\u0144\u0148\u0160\u0161\u0154\u00da\u0155\u0170\u00fd\u00dd\u0163\u00b4\u00ad\u02dd\u02db\u02c7\u02d8\u00a7\u00f7\u00b8\u00b0\u00a8\u02d9\u0171\u0158\u0159\u25a0\u00a0",
    "CP866": "\u0410\u0411\u0412\u0413\u0414\u0415\u0416\u0417\u0418\u0419\u041a\u041b\u041c\u041d\u041e\u041f\u0420\u0421\u0422\u0423\u0424\u0425\u0426\u0427\u0428\u0429\u042a\u042b\u042c\u042d\u042e\u042f\u0430\u0431\u0432\u0433\u0434\u0435\u0436\u0437\u0438\u0439\u043a\u043b\u043c\u043d\u043e\u043f\u2591\u2592\u2593\u2502\u2524\u2561\u2562\u2556\u2555\u2563\u2551\u2557\u255d\u255c\u255b\u2510\u2514\u2534\u252c\u251c\u2500\u253c\u255e\u255f\u255a\u2554\u2569\u2566\u2560\u2550\u256c\u2567\u2568\u2564\u2565\u2559\u2558\u2552\u2553\u256b\u256a\u2518\u250c\u2588\u2584\u258c\u2590\u2580\u0440\u0441\u0442\u0443\u0444\u0445\u0446\u0447\u0448\u0449\u044a\u044b\u044c\u044d\u044e\u044f\u0401\u0451\u0404\u0454\u0407\u0457\u040e\u045e\u00b0\u2219\u00b7\u221a\u2116\u00a4\u25a0\u00a0",
    "CP858": "\u00c7\u00fc\u00e9\u00e2\u00e4\u00e0\u00e5\u00e7\u00ea\u00eb\u00e8\u00ef\u00ee\u00ec\u00c4\u00c5\u00c9\u00e6\u00c6\u00f4\u00f6\u00f2\u00fb\u00f9\u00ff\u00d6\u00dc\u00f8\u00a3\u00d8\u00d7\u0192\u00e1\u00ed\u00f3\u00fa\u00f1\u00d1\u00aa\u00ba\u00bf\u00ae\u00ac\u00bd\u00bc\u00a1\u00ab\u00bb\u2591\u2592\u2593\u2502\u2524\u00c1\u00c2\u00c0\u00a9\u2563\u2551\u2557\u255d\u00a2\u00a5\u2510\u2514\u2534\u252c\u251c\u2500\u253c\u00e3\u00c3\u255a\u2554\u2569\u2566\u2560\u2550\u256c\u00a4\u00f0\u00d0\u00ca\u00cb\u00c8\u20ac\u00cd\u00ce\u00cf\u2518\u250c\u2588\u2584\u00a6\u00cc\u2580\u00d3\u00df\u00d4\u00d2\u00f5\u00d5\u00b5\u00fe\u00de\u00da\u00db\u00d9\u00fd\u00dd\u00af\u00b4\u00ad\u00b1\u2017\u00be\u00b6\u00a7\u00f7\u00b8\u00b0\u00a8\u00b7\u00b9\u00b3\u00b2\u25a0\u00a0",
    "MACINTOSH": "\u00c4\u00c5\u00c7\u00c9\u00d1\u00d6\u00dc\u00e1\u00e0\u00e2\u00e4\u00e3\u00e5\u00e7\u00e9\u00e8\u00ea\u00eb\u00ed\u00ec\u00ee\u00ef\u00f1\u00f3\u00f2\u00f4\u00f6\u00f5\u00fa\u00f9\u00fb\u00fc\u2020\u00b0\u00a2\u00a3\u00a7\u2022\u00b6\u00df\u00ae\u00a9\u2122\u00b4\u00a8\u2260\u00c6\u00d8\u221e\u00b1\u2264\u2265\u00a5\u00b5\u2202\u2211\u220f\u03c0\u222b\u00aa\u00ba\u03a9\u00e6\u00f8\u00bf\u00a1\u00ac\u221a\u0192\u2248\u2206\u00ab\u00bb\u2026\u00a0\u00c0\u00c3\u00d5\u0152\u0153\u2013\u2014\u201c\u201d\u2018\u2019\u00f7\u25ca\u00ff\u0178\u2044\u20ac\u2039\u203a\ufb01\ufb02\u2021\u00b7\u201a\u201e\u2030\u00c2\u00ca\u00c1\u00cb\u00c8\u00cd\u00ce\u00cf\u00cc\u00d3\u00d4\uf8ff\u00d2\u00da\u00db\u00d9\u0131\u02c6\u02dc\u00af\u02d8\u02d9\u02da\u00b8\u02dd\u02db\u02c7",
    "MAC-CYRILLIC": "\u0410\u0411\u0412\u0413\u0414\u0415\u0416\u0417\u0418\u0419\u041a\u041b\u041c\u041d\u041e\u041f\u0420\u0421\u0422\u0423\u0424\u0425\u0426\u0427\u0428\u0429\u042a\u042b\u042c\u042d\u042e\u042f\u2020\u00b0\u0490\u00a3\u00a7\u2022\u00b6\u0406\u00ae\u00a9\u2122\u0402\u0452\u2260\u0403\u0453\u221e\u00b1\u2264\u2265\u0456\u00b5\u0491\u0408\u0404\u0454\u0407\u0457\u0409\u0459\u040a\u045a\u0458\u0405\u00ac\u221a\u0192\u2248\u2206\u00ab\u00bb\u2026\u00a0\u040b\u045b\u040c\u045c\u0455\u2013\u2014\u201c\u201d\u2018\u2019\u00f7\u201e\u040e\u045e\u040f\u045f\u2116\u0401\u0451\u044f\u0430\u0431\u0432\u0433\u0434\u0435\u0436\u0437\u0438\u0439\u043a\u043b\u043c\u043d\u043e\u043f\u0440\u0441\u0442\u0443\u0444\u0445\u0446\u0447\u0448\u0449\u044a\u044b\u044c\u044d\u044e\u20ac",
    "MAC-CENTRALEUROPE": "\u00c4\u0100\u0101\u00c9\u0104\u00d6\u00dc\u00e1\u0105\u010c\u00e4\u010d\u0106\u0107\u00e9\u0179\u017a\u010e\u00ed\u010f\u0112\u0113\u0116\u00f3\u0117\u00f4\u00f6\u00f5\u00fa\u011a\u011b\u00fc\u2020\u00b0\u0118\u00a3\u00a7\u2022\u00b6\u00df\u00ae\u00a9\u2122\u0119\u00a8\u2260\u0123\u012e\u012f\u012a\u2264\u2265\u012b\u0136\u2202\u2211\u0142\u013b\u013c\u013d\u013e\u0139\u013a\u0145\u0146\u0143\u00ac\u221a\u0144\u0147\u2206\u00ab\u00bb\u2026\u00a0\u0148\u0150\u00d5\u0151\u014c\u2013\u2014\u201c\u201d\u2018\u2019\u00f7\u25ca\u014d\u0154\u0155\u0158\u2039\u203a\u0159\u0156\u0157\u0160\u201a\u201e\u0161\u015a\u015b\u00c1\u0164\u0165\u00cd\u017d\u017e\u016a\u00d3\u00d4\u016b\u016e\u00da\u016f\u0170\u0171\u0172\u0173\u00dd\u00fd\u0137\u017b\u0141\u017c\u0122\u02c7",
    "KOI8-R": "\u2500\u2502\u250c\u2510\u2514\u2518\u251c\u2524\u252c\u2534\u253c\u2580\u2584\u2588\u258c\u2590\u2591\u2592\u2593\u2320\u25a0\u2219\u221a\u2248\u2264\u2265\u00a0\u2321\u00b0\u00b2\u00b7\u00f7\u2550\u2551\u2552\u0451\u2553\u2554\u2555\u2556\u2557\u2558\u2559\u255a\u255b\u255c\u255d\u255e\u255f\u2560\u2561\u0401\u2562\u2563\u2564\u2565\u2566\u2567\u2568\u2569\u256a\u256b\u256c\u00a9\u044e\u0430\u0431\u0446\u0434\u0435\u0444\u0433\u0445\u0438\u0439\u043a\u043b\u043c\u043d\u043e\u043f\u044f\u0440\u0441\u0442\u0443\u0436\u0432\u044c\u044b\u0437\u0448\u044d\u0449\u0447\u044a\u042e\u0410\u0411\u0426\u0414\u0415\u0424\u0413\u0425\u0418\u0419\u041a\u041b\u041c\u041d\u041e\u041f\u042f\u0420\u0421\u0422\u0423\u0416\u0412\u042c\u042b\u0417\u0428\u042d\u0429\u0427\u042a",
    "KOI8-U": "\u2500\u2502\u250c\u2510\u2514\u2518\u251c\u2524\u252c\u2534\u253c\u2580\u2584\u2588\u258c\u2590\u2591\u2592\u2593\u2320\u25a0\u2219\u221a\u2248\u2264\u2265\u00a0\u2321\u00b0\u00b2\u00b7\u00f7\u2550\u2551\u2552\u0451\u0454\u2554\u0456\u0457\u2557\u2558\u2559\u255a\u255b\u0491\u255d\u255e\u255f\u2560\u2561\u0401\u0404\u2563\u0406\u0407\u2566\u2567\u2568\u2569\u256a\u0490\u256c\u00a9\u044e\u0430\u0431\u0446\u0434\u0435\u0444\u0433\u0445\u0438\u0439\u043a\u043b\u043c\u043d\u043e\u043f\u044f\u0440\u0441\u0442\u0443\u0436\u0432\u044c\u044b\u0437\u0448\u044d\u0449\u0447\u044a\u042e\u0410\u0411\u0426\u0414\u0415\u0424\u0413\u0425\u0418\u0419\u041a\u041b\u041c\u041d\u041e\u041f\u042f\u0420\u0421\u0422\u0423\u0416\u0412\u042c\u042b\u0417\u0428\u042d\u0429\u0427\u042a",
  };


  const ENCODING_ALIASES = {
    'CP1252': 'WINDOWS-1252',
    'WIN1252': 'WINDOWS-1252',
    'WINDOWS1252': 'WINDOWS-1252',
    'WIN-1252': 'WINDOWS-1252',
    'CP1250': 'WINDOWS-1250',
    'WIN1250': 'WINDOWS-1250',
    'WINDOWS1250': 'WINDOWS-1250',
    'WIN-1250': 'WINDOWS-1250',
    'CP1251': 'WINDOWS-1251',
    'WIN1251': 'WINDOWS-1251',
    'WINDOWS1251': 'WINDOWS-1251',
    'WIN-1251': 'WINDOWS-1251',
    'CP1253': 'WINDOWS-1253',
    'WIN1253': 'WINDOWS-1253',
    'WINDOWS1253': 'WINDOWS-1253',
    'WIN-1253': 'WINDOWS-1253',
    'CP1254': 'WINDOWS-1254',
    'WIN1254': 'WINDOWS-1254',
    'WINDOWS1254': 'WINDOWS-1254',
    'WIN-1254': 'WINDOWS-1254',
    'CP1255': 'WINDOWS-1255',
    'WIN1255': 'WINDOWS-1255',
    'WINDOWS1255': 'WINDOWS-1255',
    'WIN-1255': 'WINDOWS-1255',
    'CP1256': 'WINDOWS-1256',
    'WIN1256': 'WINDOWS-1256',
    'WINDOWS1256': 'WINDOWS-1256',
    'WIN-1256': 'WINDOWS-1256',
    'CP1257': 'WINDOWS-1257',
    'WIN1257': 'WINDOWS-1257',
    'WINDOWS1257': 'WINDOWS-1257',
    'WIN-1257': 'WINDOWS-1257',
    'CP1258': 'WINDOWS-1258',
    'WIN1258': 'WINDOWS-1258',
    'WINDOWS1258': 'WINDOWS-1258',
    'WIN-1258': 'WINDOWS-1258',
    'CP874': 'WINDOWS-874',
    'WIN874': 'WINDOWS-874',
    'WINDOWS874': 'WINDOWS-874',
    'TIS620': 'WINDOWS-874',
    'TIS-620': 'WINDOWS-874',
    'LATIN1': 'ISO-8859-1',
    'LATIN-1': 'ISO-8859-1',
    'ISO88591': 'ISO-8859-1',
    'ISO8859-1': 'ISO-8859-1',
    'LATIN2': 'ISO-8859-2',
    'LATIN-2': 'ISO-8859-2',
    'ISO88592': 'ISO-8859-2',
    'LATIN3': 'ISO-8859-3',
    'LATIN-3': 'ISO-8859-3',
    'ISO88593': 'ISO-8859-3',
    'LATIN4': 'ISO-8859-4',
    'LATIN-4': 'ISO-8859-4',
    'ISO88594': 'ISO-8859-4',
    'LATIN5': 'ISO-8859-9',
    'LATIN-5': 'ISO-8859-9',
    'LATIN6': 'ISO-8859-10',
    'LATIN-6': 'ISO-8859-10',
    'LATIN7': 'ISO-8859-13',
    'LATIN-7': 'ISO-8859-13',
    'LATIN8': 'ISO-8859-14',
    'LATIN-8': 'ISO-8859-14',
    'LATIN9': 'ISO-8859-15',
    'LATIN-9': 'ISO-8859-15',
    'LATIN10': 'ISO-8859-16',
    'LATIN-10': 'ISO-8859-16',
    'IBM437': 'CP437',
    'OEM437': 'CP437',
    'DOS437': 'CP437',
    'IBM850': 'CP850',
    'OEM850': 'CP850',
    'DOS850': 'CP850',
    'IBM852': 'CP852',
    'OEM852': 'CP852',
    'DOS852': 'CP852',
    'IBM866': 'CP866',
    'OEM866': 'CP866',
    'DOS866': 'CP866',
    'IBM858': 'CP858',
    'OEM858': 'CP858',
    'MAC': 'MACINTOSH',
    'MACROMAN': 'MACINTOSH',
    'MAC_ROMAN': 'MACINTOSH',
    'MACCYRILLIC': 'MAC-CYRILLIC',
    'MAC_CYRILLIC': 'MAC-CYRILLIC',
    'MACCENTRALEUROPE': 'MAC-CENTRALEUROPE',
    'MAC_CENTRALEUROPE': 'MAC-CENTRALEUROPE',
    'MACLATIN2': 'MAC-CENTRALEUROPE',
    'KOI8R': 'KOI8-R',
    'KOI8U': 'KOI8-U',
    'SJIS': 'SHIFT_JIS',
    'SHIFTJIS': 'SHIFT_JIS',
    'CP932': 'SHIFT_JIS',
    'WINDOWS-31J': 'SHIFT_JIS',
    'MSKANJI': 'SHIFT_JIS',
    'EUCJP': 'EUC-JP',
    'EUC_JP': 'EUC-JP',
    'JIS': 'ISO-2022-JP',
    'ISO2022JP': 'ISO-2022-JP',
    'UTF8': 'UTF-8',
    'UTF16': 'UTF-16',
    'UTF16LE': 'UTF-16LE',
    'UTF16BE': 'UTF-16BE',
    'UTF32': 'UTF-32LE',
    'UTF32LE': 'UTF-32LE',
    'UTF32BE': 'UTF-32BE',
    'GB2312': 'GBK',
    'CP936': 'GBK',
    'CP950': 'BIG5',
    'CP949': 'EUC-KR'
  };

  function canonicalizeEncoding(name) {
    if (!name) return 'UTF-8';
    const clean = String(name).trim().toUpperCase().replace(/[\s_]/g, '-');
    const noHyphen = clean.replace(/-/g, '');
    if (ENCODING_ALIASES[clean]) return ENCODING_ALIASES[clean];
    if (ENCODING_ALIASES[noHyphen]) return ENCODING_ALIASES[noHyphen];
    if (SBCS_TABLES[clean]) return clean;
    if (SBCS_TABLES[noHyphen]) return noHyphen;
    return clean;
  }

  const SBCS_REV_CACHE = {};
  function getSbcsReverseMap(encoding) {
    const enc = canonicalizeEncoding(encoding);
    if (SBCS_REV_CACHE[enc]) return SBCS_REV_CACHE[enc];
    const table = SBCS_TABLES[enc];
    if (!table) return null;
    const rev = new Map();
    for (let i = 0; i < 128; i++) {
      const ch = table.charAt(i);
      if (ch && ch !== '\uFFFD' && !rev.has(ch)) {
        rev.set(ch, 128 + i);
      }
    }
    SBCS_REV_CACHE[enc] = rev;
    return rev;
  }

  function encodeUtf8(str) {
    if (typeof TextEncoder !== 'undefined') {
      return Array.from(new TextEncoder().encode(str));
    }
    const bytes = [];
    for (let i = 0; i < str.length; i++) {
      let code = str.charCodeAt(i);
      if (code >= 0xD800 && code <= 0xDBFF && i + 1 < str.length) {
        const next = str.charCodeAt(i + 1);
        if (next >= 0xDC00 && next <= 0xDFFF) {
          code = 0x10000 + ((code - 0xD800) << 10) + (next - 0xDC00);
          i++;
        }
      }
      if (code < 0x80) {
        bytes.push(code);
      } else if (code < 0x800) {
        bytes.push(0xC0 | (code >> 6), 0x80 | (code & 0x3F));
      } else if (code < 0x10000) {
        bytes.push(0xE0 | (code >> 12), 0x80 | ((code >> 6) & 0x3F), 0x80 | (code & 0x3F));
      } else {
        bytes.push(0xF0 | (code >> 18), 0x80 | ((code >> 12) & 0x3F), 0x80 | ((code >> 6) & 0x3F), 0x80 | (code & 0x3F));
      }
    }
    return bytes;
  }

  function decodeUtf8(bytes) {
    if (typeof TextDecoder !== 'undefined') {
      return new TextDecoder('utf-8', { fatal: false }).decode(new Uint8Array(bytes));
    }
    let res = '';
    for (let i = 0; i < bytes.length; ) {
      const b1 = bytes[i++];
      if (b1 < 0x80) {
        res += String.fromCharCode(b1);
      } else if (b1 >= 0xC0 && b1 <= 0xDF && i < bytes.length) {
        const b2 = bytes[i++];
        res += String.fromCharCode(((b1 & 0x1F) << 6) | (b2 & 0x3F));
      } else if (b1 >= 0xE0 && b1 <= 0xEF && i + 1 < bytes.length) {
        const b2 = bytes[i++];
        const b3 = bytes[i++];
        res += String.fromCharCode(((b1 & 0x0F) << 12) | ((b2 & 0x3F) << 6) | (b3 & 0x3F));
      } else if (b1 >= 0xF0 && b1 <= 0xF7 && i + 2 < bytes.length) {
        const b2 = bytes[i++];
        const b3 = bytes[i++];
        const b4 = bytes[i++];
        const cp = ((b1 & 0x07) << 18) | ((b2 & 0x3F) << 12) | ((b3 & 0x3F) << 6) | (b4 & 0x3F);
        res += String.fromCodePoint(cp);
      } else {
        res += '\uFFFD';
      }
    }
    return res;
  }

  function parseInputToBytes(input, options = {}) {
    if (input instanceof Uint8Array || Array.isArray(input)) {
      return Array.from(input);
    }
    const str = String(input != null ? input : '').trim();
    if (!str) return [];

    const hexTokens = str.split(/[\s,]+/);
    if (options && (options.format === 'hex' || options.fromFormat === 'hex' || options.hex)) {
      if (hexTokens.every(t => /^(0x)?[0-9a-f]{1,2}$/i.test(t))) {
        return hexTokens.map(t => parseInt(t.replace(/^0x/i, ''), 16));
      }
    }
    if (
      (hexTokens.length > 1 && hexTokens.every(t => /^(0x)?[0-9a-f]{1,2}$/i.test(t))) ||
      (hexTokens.length === 1 && (/^0x[0-9a-f]{1,2}$/i.test(hexTokens[0]) || /^[89a-f][0-9a-f]$/i.test(hexTokens[0])))
    ) {
      return hexTokens.map(t => parseInt(t.replace(/^0x/i, ''), 16));
    }

    if (/%[0-9a-f]{2}/i.test(str) && !str.includes(' ')) {
      const bytes = [];
      for (let i = 0; i < str.length; ) {
        if (str[i] === '%' && i + 2 < str.length && /^[0-9a-f]{2}$/i.test(str.substr(i + 1, 2))) {
          bytes.push(parseInt(str.substr(i + 1, 2), 16));
          i += 3;
        } else {
          bytes.push(str.charCodeAt(i) & 0xFF);
          i++;
        }
      }
      return bytes;
    }

    let hasOver255 = false;
    for (let i = 0; i < str.length; i++) {
      if (str.charCodeAt(i) > 255) {
        hasOver255 = true;
        break;
      }
    }
    if (hasOver255) {
      return encodeUtf8(str);
    }
    const bytes = [];
    for (let i = 0; i < str.length; i++) {
      bytes.push(str.charCodeAt(i) & 0xFF);
    }
    return bytes;
  }

  // Build the reverse index once per requested codec from the browser's own mappings.
  const multibyteMaps = new Map();
  function encodeMultibyte(raw, enc, fallback) {
    if (!multibyteMaps.has(enc)) {
      const decoder = new TextDecoder(enc);
      const map = new Map();
      const pair = new Uint8Array(2);
      for (let lead = 0x81; lead <= 0xfe; lead++) {
        pair[0] = lead;
        for (let trail = 0x40; trail <= 0xfe; trail++) {
          pair[1] = trail;
          const ch = decoder.decode(pair);
          if (!ch.includes('\ufffd') && Array.from(ch).length === 1 && !map.has(ch)) {
            map.set(ch, (lead << 8) | trail);
          }
        }
      }
      multibyteMaps.set(enc, map);
    }
    const map = multibyteMaps.get(enc);
    const bytes = [];
    for (const ch of raw) {
      const cp = ch.codePointAt(0);
      if (cp < 128) bytes.push(cp);
      else if (enc === 'GBK' && ch === '€') bytes.push(0x80);
      else if (map.has(ch)) {
        const code = map.get(ch);
        bytes.push(code >> 8, code & 255);
      } else if (fallback === 'question') bytes.push(63);
      else if (fallback === 'html-entity') bytes.push(...encodeUtf8('&#' + cp + ';'));
      else throw new Error('Cannot encode U+' + cp.toString(16).toUpperCase() + ' in ' + enc);
    }
    return bytes;
  }

  function encodeStringToBytes(text, encoding, options = {}) {
    const enc = canonicalizeEncoding(encoding);
    const raw = String(text != null ? text : '');
    const fallback = options.fallback || 'html-entity';

    if (enc === 'UTF-8') {
      const bytes = encodeUtf8(raw);
      if (options.bom) return [0xEF, 0xBB, 0xBF, ...bytes];
      return bytes;
    }
    if (enc === 'UTF-32LE' || enc === 'UTF-32BE') {
      const little = enc === 'UTF-32LE';
      const bytes = [];
      for (const ch of options.bom ? '\ufeff' + raw : raw) {
        const cp = ch.codePointAt(0);
        if (cp >= 0xd800 && cp <= 0xdfff) throw new Error('Invalid Unicode scalar');
        const unit = [cp & 255, (cp >> 8) & 255, cp >> 16, 0];
        bytes.push(...(little ? unit : unit.reverse()));
      }
      return bytes;
    }
    if (enc === 'ASCII') {
      const bytes = [];
      for (let i = 0; i < raw.length; i++) {
        const c = raw.charCodeAt(i);
        if (c < 128) bytes.push(c);
        else if (fallback === 'question') bytes.push(63);
        else if (fallback === 'error') throw new Error(`Character '${raw[i]}' cannot be represented in ASCII`);
        else {
          const ent = `&#${c};`;
          for (let j = 0; j < ent.length; j++) bytes.push(ent.charCodeAt(j));
        }
      }
      return bytes;
    }
    if (enc === 'UTF-16LE' || enc === 'UTF-16BE' || enc === 'UTF-16') {
      const isLE = enc === 'UTF-16LE' || enc === 'UTF-16';
      const bytes = [];
      if (options.bom) {
        if (isLE) bytes.push(0xFF, 0xFE);
        else bytes.push(0xFE, 0xFF);
      }
      for (let i = 0; i < raw.length; i++) {
        const c = raw.charCodeAt(i);
        if (isLE) bytes.push(c & 0xFF, (c >> 8) & 0xFF);
        else bytes.push((c >> 8) & 0xFF, c & 0xFF);
      }
      return bytes;
    }

    if (SBCS_TABLES[enc]) {
      const revMap = getSbcsReverseMap(enc);
      const bytes = [];
      for (let i = 0; i < raw.length; i++) {
        const ch = raw[i];
        const code = ch.charCodeAt(0);
        if (code < 128) {
          bytes.push(code);
        } else if (revMap && revMap.has(ch)) {
          bytes.push(revMap.get(ch));
        } else if (fallback === 'question') {
          bytes.push(63);
        } else if (fallback === 'error') {
          throw new Error(`Character '${ch}' cannot be encoded in ${enc}`);
        } else {
          const cp = raw.codePointAt(i);
          if (cp > 0xFFFF) i++;
          const ent = `&#${cp};`;
          for (let j = 0; j < ent.length; j++) {
            bytes.push(ent.charCodeAt(j));
          }
        }
      }
      return bytes;
    }

    if (enc === 'SHIFT_JIS' || enc === 'EUC-JP' || enc === 'ISO-2022-JP') {
      const encObj = typeof Encoding !== 'undefined' ? Encoding : (typeof root !== 'undefined' && root.Encoding ? root.Encoding : null);
      if (encObj) {
        const jTarget = enc === 'SHIFT_JIS' ? 'SJIS' : (enc === 'EUC-JP' ? 'EUCJP' : 'JIS');
        return encObj.convert(encObj.stringToCode(raw), {
          to: jTarget,
          from: 'UNICODE',
          fallback: fallback === 'question' ? '?' : 'html-entity'
        });
      }
    }

    if (['GBK', 'BIG5', 'EUC-KR'].includes(enc)) return encodeMultibyte(raw, enc, options.fallback);
    if (enc === 'UNICODE') return encodeUtf8(raw);
    throw new Error('Unsupported output encoding: ' + enc);
  }

  function decodeBytesToString(bytesInput, encoding, options = {}) {
    const enc = canonicalizeEncoding(encoding);
    const bytes = parseInputToBytes(bytesInput, options);
    if (!bytes || bytes.length === 0) return '';

    let startIdx = 0;
    if (enc === 'UTF-8' && bytes[0] === 0xEF && bytes[1] === 0xBB && bytes[2] === 0xBF) {
      startIdx = 3;
    } else if ((enc === 'UTF-16LE' || enc === 'UTF-16') && bytes[0] === 0xFF && bytes[1] === 0xFE) {
      startIdx = 2;
    } else if (enc === 'UTF-16BE' && bytes[0] === 0xFE && bytes[1] === 0xFF) {
      startIdx = 2;
    }
    const cleanBytes = startIdx > 0 ? bytes.slice(startIdx) : bytes;

    if (enc === 'UTF-32LE' || enc === 'UTF-32BE') {
      if (bytes.length % 4) throw new Error('Incomplete UTF-32 input');
      const data = new DataView(Uint8Array.from(bytes).buffer);
      let result = '';
      for (let i = 0; i < bytes.length; i += 4) {
        const cp = data.getUint32(i, enc === 'UTF-32LE');
        if (!i && cp === 0xfeff) continue;
        if (cp > 0x10ffff || (cp >= 0xd800 && cp <= 0xdfff)) throw new Error('Invalid UTF-32 scalar');
        result += String.fromCodePoint(cp);
      }
      return result;
    }
    if (enc === 'UTF-8') {
      return decodeUtf8(cleanBytes);
    }
    if (enc === 'ASCII') {
      return cleanBytes.map(b => (b < 128 ? String.fromCharCode(b) : '\uFFFD')).join('');
    }
    if (enc === 'UTF-16LE' || enc === 'UTF-16') {
      let res = '';
      for (let i = 0; i + 1 < cleanBytes.length; i += 2) {
        res += String.fromCharCode(cleanBytes[i] | (cleanBytes[i + 1] << 8));
      }
      return res;
    }
    if (enc === 'UTF-16BE') {
      let res = '';
      for (let i = 0; i + 1 < cleanBytes.length; i += 2) {
        res += String.fromCharCode((cleanBytes[i] << 8) | cleanBytes[i + 1]);
      }
      return res;
    }

    if (SBCS_TABLES[enc]) {
      const table = SBCS_TABLES[enc];
      let res = '';
      for (let i = 0; i < cleanBytes.length; i++) {
        const b = cleanBytes[i] & 0xFF;
        if (b < 128) {
          res += String.fromCharCode(b);
        } else {
          res += table.charAt(b - 128);
        }
      }
      return res;
    }

    if (enc === 'SHIFT_JIS' || enc === 'EUC-JP' || enc === 'ISO-2022-JP') {
      const encObj = typeof Encoding !== 'undefined' ? Encoding : (typeof root !== 'undefined' && root.Encoding ? root.Encoding : null);
      if (encObj) {
        const jFrom = enc === 'SHIFT_JIS' ? 'SJIS' : (enc === 'EUC-JP' ? 'EUCJP' : 'JIS');
        const unicodeArray = encObj.convert(cleanBytes, {
          to: 'UNICODE',
          from: jFrom
        });
        return encObj.codeToString(unicodeArray);
      }
    }

    if (typeof TextDecoder !== 'undefined') {
      try {
        const d = new TextDecoder(enc.toLowerCase(), { fatal: false });
        return d.decode(new Uint8Array(cleanBytes));
      } catch (e) {}
    }

    if (enc === 'UNICODE') return decodeUtf8(cleanBytes);
    throw new Error('Unsupported input encoding: ' + enc);
  }

  function detectEncoding(input, options = {}) {
    const bytes = parseInputToBytes(input, options);
    if (!bytes || bytes.length === 0) return 'UTF-8';

    if (bytes.length >= 3 && bytes[0] === 0xEF && bytes[1] === 0xBB && bytes[2] === 0xBF) return 'UTF-8';
    if (bytes.length >= 2 && bytes[0] === 0xFE && bytes[1] === 0xFF) return 'UTF-16BE';
    if (bytes.length >= 2 && bytes[0] === 0xFF && bytes[1] === 0xFE) return 'UTF-16LE';

    let hasHigh = false;
    for (let i = 0; i < bytes.length; i++) {
      if (bytes[i] >= 128) {
        hasHigh = true;
        break;
      }
    }
    if (!hasHigh) return 'ASCII';

    let isValidUtf8 = true;
    let hasMultiByte = false;
    for (let i = 0; i < bytes.length; ) {
      const b = bytes[i++];
      if (b < 0x80) continue;
      if (b >= 0xC2 && b <= 0xDF) {
        if (i >= bytes.length || (bytes[i] & 0xC0) !== 0x80) { isValidUtf8 = false; break; }
        i++; hasMultiByte = true;
      } else if (b >= 0xE0 && b <= 0xEF) {
        if (i + 1 >= bytes.length || (bytes[i] & 0xC0) !== 0x80 || (bytes[i + 1] & 0xC0) !== 0x80) { isValidUtf8 = false; break; }
        i += 2; hasMultiByte = true;
      } else if (b >= 0xF0 && b <= 0xF4) {
        if (i + 2 >= bytes.length || (bytes[i] & 0xC0) !== 0x80 || (bytes[i + 1] & 0xC0) !== 0x80 || (bytes[i + 2] & 0xC0) !== 0x80) { isValidUtf8 = false; break; }
        i += 3; hasMultiByte = true;
      } else {
        isValidUtf8 = false; break;
      }
    }
    if (isValidUtf8 && hasMultiByte) return 'UTF-8';

    const win1252Specific = new Set([0x80, 0x82, 0x83, 0x84, 0x85, 0x86, 0x87, 0x88, 0x89, 0x8A, 0x8B, 0x8C, 0x8E, 0x91, 0x92, 0x93, 0x94, 0x95, 0x96, 0x97, 0x98, 0x99, 0x9A, 0x9B, 0x9C, 0x9E, 0x9F]);
    let win1252Hits = 0;
    for (let i = 0; i < bytes.length; i++) {
      if (win1252Specific.has(bytes[i])) win1252Hits++;
    }
    if (win1252Hits > 0) return 'WINDOWS-1252';

    let boxHits = 0;
    for (let i = 0; i < bytes.length; i++) {
      if (bytes[i] >= 0xB0 && bytes[i] <= 0xDF) boxHits++;
    }
    if (boxHits >= 3 || (boxHits > 0 && boxHits >= bytes.length * 0.2)) return 'CP437';

    return 'WINDOWS-1252';
  }

  const segmenters = new Map();
  function segments(text, granularity) {
    if (!segmenters.has(granularity)) {
      segmenters.set(granularity, new Intl.Segmenter(undefined, { granularity }));
    }
    return segmenters.get(granularity).segment(text);
  }

  function graphemes(text) {
    return Array.from(segments(text, 'grapheme'), part => part.segment);
  }

  function capitalize(word) {
    return word.toLowerCase().replace(/^\p{L}/u, c => c.toUpperCase());
  }

  function identifierWords(text) {
    return text.replace(/(\p{Ll})(\p{Lu})/gu, '$1 $2').match(/[\p{L}\p{N}][\p{L}\p{N}\p{M}\u200c\u200d]*/gu) || [];
  }

  function integer(value, name, min = Number.MIN_SAFE_INTEGER, max = Number.MAX_SAFE_INTEGER) {
    const n = Number(value);
    if (!String(value).trim() || !Number.isSafeInteger(n) || n < min || n > max) {
      throw new Error('Invalid ' + name + ' (expected an integer in range)');
    }
    return n;
  }

  function formatNumber(value, width) {
    return (value < 0 ? '-' : '') + String(Math.abs(value)).padStart(width, '0');
  }

  // v1 payload: salt (16 bytes), IV (12 bytes), AES-GCM ciphertext and tag.
  async function passwordKey(password, salt) {
    if (!password) throw new Error('Password required');
    const subtle = globalThis.crypto?.subtle;
    if (!subtle) throw new Error('Web Crypto unavailable. Use HTTPS or localhost.');
    const material = await subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
    return subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 600000, hash: 'SHA-256' },
      material, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }

  const TextEngine = {
    async encrypt(text, password) {
      const salt = crypto.getRandomValues(new Uint8Array(16));
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const key = await passwordKey(password, salt);
      const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(text));
      const payload = new Uint8Array(28 + data.byteLength);
      payload.set(salt);
      payload.set(iv, 16);
      payload.set(new Uint8Array(data), 28);
      let bin = '';
      for (let i = 0; i < payload.length; i += 8192) bin += String.fromCharCode(...payload.subarray(i, i + 8192));
      return 'v1:' + btoa(bin);
    },

    async decrypt(text, password) {
      const input = text.trim();
      if (!input.startsWith('v1:')) return this.decryptTEA(input, password);
      const payload = Uint8Array.from(atob(input.slice(3)), c => c.charCodeAt(0));
      if (payload.length < 44) throw new Error('Incomplete ciphertext');
      const key = await passwordKey(password, payload.subarray(0, 16));
      try {
        const data = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: payload.subarray(16, 28) },
          key, payload.subarray(28));
        return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(data);
      } catch {
        throw new Error('Incorrect password or damaged ciphertext');
      }
    },

    count(text, options = {}) {
      const raw = String(text || "").replace(/\r/g, "");
      let processed = raw;
      if (options.skipHtml) {
        processed = processed.replace(/<[^>]*>/g, "");
      }

      const chars = options.noSpaces ? processed.replace(/\s/g, '')
        : options.linebreakAsSpace ? processed.replace(/\n/g, ' ') : processed.replace(/\n/g, '');
      let charCount = 0;
      for (const part of segments(chars, 'grapheme')) charCount++;

      const wordsMatch = [];
      for (const part of segments(processed, 'word')) {
        if (part.isWordLike) wordsMatch.push(part.segment);
      }
      const wordCount = wordsMatch.length;
      let sentCount = 0;
      for (const part of segments(processed, 'sentence')) {
        if (part.segment.trim()) sentCount++;
      }

      const lineCount = raw.length === 0 ? 0 : raw.split("\n").length;
      const byteCount = new TextEncoder().encode(raw).length;

      let customCount = 0;
      if (options.query) {
        try {
          const flags = options.caseSensitive ? "g" : "gi";
          const pat = options.regex ? options.query : options.query.replace(/[.*+?^=${}()|[\]\\\/]/g, "\\$&");
          const re = new RegExp(pat, flags);
          const m = raw.match(re);
          customCount = m ? m.length : 0;
        } catch (e) {
          throw new Error('Invalid count pattern: ' + e.message);
        }
      }

      let wordFrequency = [];
      if (options.frequency && wordsMatch) {
        const freqMap = Object.create(null);
        for (const w of wordsMatch) {
          const lower = w.normalize('NFC').toLowerCase();
          freqMap[lower] = (freqMap[lower] || 0) + 1;
        }
        wordFrequency = Object.entries(freqMap)
          .map(([word, count]) => ({
            word,
            count,
            percent: ((count / wordCount) * 100).toFixed(2)
          }))
          .sort((a, b) => b.count - a.count || a.word.localeCompare(b.word));
      }

      return {
        characters: charCount,
        words: wordCount,
        sentences: sentCount,
        lines: lineCount,
        bytes: byteCount,
        customQueryCount: customCount,
        frequency: wordFrequency
      };
    },

    findAndReplace(text, find, replaceWith, options = {}) {
      const raw = String(text || "").replace(/\r/g, "");
      if (find === "" || find === undefined || find === null) return { text: raw, matches: 0 };

      let flags = "";
      if (options.global !== false) flags += "g";
      if (!options.caseSensitive) flags += "i";
      if (options.multiline) flags += "m";

      let regex;
      try {
        if (options.regex) {
          regex = new RegExp(find, flags);
        } else {
          regex = new RegExp(find.replace(/[.*+?^=${}()|[\]\\\/]/g, "\\$&"), flags);
        }
      } catch (err) {
        return { text: raw, matches: 0, error: err.message };
      }

      const matchMatches = raw.match(regex);
      const count = matchMatches ? (regex.global ? matchMatches.length : 1) : 0;
      const res = raw.replace(regex, options.regex ? (replaceWith ?? "") : () => replaceWith ?? "");
      return { text: res, matches: count };
    },

    changeCase(text, mode = "upper") {
      const raw = String(text || "").replace(/\r/g, "");
      switch (mode.toLowerCase()) {
        case "upper":
        case "uppercase":
          return raw.toUpperCase();
        case "lower":
        case "lowercase":
          return raw.toLowerCase();
        case "title":
        case "word":
        case "capitalize":
          return raw.replace(/\p{L}[\p{L}\p{M}\u200c\u200d]*(?:['’]\p{L}[\p{L}\p{M}]*)*/gu, capitalize);
        case "sentence":
          return Array.from(segments(raw, 'sentence'), part =>
            part.segment.toLowerCase().replace(/\p{L}/u, c => c.toUpperCase())).join('');
        case "random":
        case "randomcase":
        case "mock":
          return raw.split("").map(c => Math.random() > 0.5 ? c.toUpperCase() : c.toLowerCase()).join("");
        case "camel":
        case "camelcase":
          return identifierWords(raw).map((word, i) => i ? capitalize(word) : word.toLowerCase()).join('');
        case "snake":
        case "snakecase":
          return identifierWords(raw).join('_').toLowerCase();
        case "kebab":
        case "kebabcase":
          return identifierWords(raw).join('-').toLowerCase();
        case "inverse":
        case "invert":
          return raw.split("").map(c => c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase()).join("");
        default:
          return raw;
      }
    },

    removeAccents(text) {
      const raw = String(text || "").replace(/\r/g, "");
      let count = 0;
      const chars = Array.from(raw);
      for (let i = 0; i < chars.length; i++) {
        const code = chars[i].charCodeAt(0);
        if (code > 124) {
          const idx = sec.indexOf(String(code));
          if (idx !== -1) {
            chars[i] = rep[idx];
            count++;
          }
        }
      }
      const res = chars.join("").normalize("NFD").replace(/[\u0300-\u036f]/g, () => {
        count++;
        return "";
      });
      return { text: res, removedCount: count };
    },

    removeSpaces(text, mode = "unwanted") {
      const raw = String(text || "").replace(/\r/g, "");
      const lines = raw.split("\n");
      let resLines = [];

      switch (mode) {
        case "all":
          return { text: raw.replace(/[^\S\n]+/g, ""), mode: "all" };
        case "trim":
          resLines = lines.map(l => l.trim());
          return { text: resLines.join("\n"), mode: "trim" };
        case "collapse":
        case "unwanted":
        default:
          resLines = lines.map(l => l.trim().replace(/[ \t]{2,}/g, " "));
          return { text: resLines.join("\n"), mode: "unwanted" };
      }
    },

    addPrefixSuffix(text, prefix = "", suffix = "") {
      const raw = String(text || "").replace(/\r/g, "");
      const lines = raw.split("\n");
      const res = lines.map(line => prefix + line + suffix);
      return res.join("\n");
    },

    lineBreaks(text, action = "remove", options = {}) {
      const raw = String(text || "").replace(/\r/g, "");
      if (action === "remove") {
        const replaceWith = options.replaceWith !== undefined ? options.replaceWith : "";
        return raw.replace(/\n/g, replaceWith);
      }
      if (action === "add_match") {
        const matchText = options.matchText || "";
        if (!matchText) return raw;
        let flags = options.caseSensitive ? "g" : "gi";
        const esc = matchText.replace(/[.*+?^=${}()|[\]\\\/]/g, "\\$&");
        const re = new RegExp("(" + esc + ")", flags);
        let cur = raw;
        if (options.removeExisting) cur = cur.replace(/\n/g, "");
        if (options.position === "before") {
          return cur.replace(re, "\n$1");
        } else {
          return cur.replace(re, "$1\n");
        }
      }
      if (action === "wrap" || action === "chunk") {
        const width = integer(options.width ?? 80, 'width', 1);
        let cur = raw;
        if (options.removeExisting) cur = cur.replace(/\n/g, "");
        if (options.escapeExisting) cur = cur.replace(/\n/g, "\\n");
        return cur.split('\n').map(line => {
          const chars = graphemes(line);
          const lines = [];
          for (let i = 0; i < chars.length;) {
            let end = Math.min(i + width, chars.length);
            if (options.wordWrap && end < chars.length) {
              let boundary = end;
              while (boundary > i && !/\s/.test(chars[boundary])) boundary--;
              if (boundary > i) end = boundary;
            }
            lines.push(chars.slice(i, end).join(''));
            i = end + (options.wordWrap && end < chars.length && /\s/.test(chars[end]) ? 1 : 0);
          }
          return lines.join('\n');
        }).join('\n');
      }
      return raw;
    },

    joinLines(text, options = {}) {
      const delimiter = options.delimiter !== undefined ? options.delimiter : ", ";
      const prefix = options.prefix || "";
      const suffix = options.suffix || "";

      if (Array.isArray(text)) {
        const maxLines = Math.max(...text.map(col => col.split("\n").length));
        const sets = [];
        for (let i = 0; i < maxLines; i++) {
          const parts = text.map(col => {
            const lines = col.split("\n");
            return lines[i] !== undefined ? lines[i] : (options.fill || "");
          });
          sets.push(prefix + parts.join(delimiter) + suffix);
        }
        return sets.join(options.joinSets || "\n");
      }

      const raw = String(text || "").replace(/\r/g, "");
      const lines = raw.split("\n");
      return prefix + lines.join(delimiter) + suffix;
    },

    removeDuplicates(text, options = {}) {
      const raw = String(text || "").replace(/\r/g, "");
      const lines = raw.split("\n");
      const seen = new Set();
      const kept = [];
      const removed = [];

      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        if (options.removeEmpty && line.trim() === "") {
          removed.push({ index: i + 1, line, reason: "empty" });
          continue;
        }
        const key = options.caseSensitive ? line : line.toLowerCase();
        if (seen.has(key)) {
          removed.push({ index: i + 1, line, reason: "duplicate" });
        } else {
          seen.add(key);
          kept.push(line);
        }
      }

      return {
        text: kept.join("\n"),
        removedCount: removed.length,
        removedLines: removed
      };
    },

    removeEmptyLines(text, options = {}) {
      const raw = String(text || "").replace(/\r/g, "");
      const lines = raw.split("\n");
      const removeWhitespaceOnly = options.whitespaceOnly !== false;
      const kept = [];
      let removedCount = 0;

      for (let i = 0; i < lines.length; i++) {
        const l = lines[i];
        const isEmpty = removeWhitespaceOnly ? l.trim() === "" : l === "";
        if (isEmpty) {
          removedCount++;
        } else {
          kept.push(l);
        }
      }

      return {
        text: kept.join("\n"),
        removedCount
      };
    },

    filterLines(text, pattern, options = {}) {
      const raw = String(text || "").replace(/\r/g, "");
      const lines = raw.split("\n");
      const invert = options.invert || options.not || false;
      const caseSen = options.caseSensitive || false;

      let regex;
      if (Array.isArray(pattern)) {
        const escPatterns = pattern.map(p => options.regex ? p : p.replace(/[.*+?^=${}()|[\]\\\/]/g, "\\$&"));
        if (options.mode === "AND") {
          const combined = "(?=.*" + escPatterns.join(")(?=.*") + ")";
          regex = new RegExp(combined, caseSen ? "" : "i");
        } else {
          regex = new RegExp("(" + escPatterns.join("|") + ")", caseSen ? "" : "i");
        }
      } else {
        const p = options.regex ? pattern : String(pattern || "").replace(/[.*+?^=${}()|[\]\\\/]/g, "\\$&");
        regex = new RegExp(p, caseSen ? "" : "i");
      }

      const kept = [];
      const removed = [];

      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const matches = regex.test(line);
        if ((matches && !invert) || (!matches && invert)) {
          kept.push(line);
        } else {
          removed.push({ index: i + 1, line });
        }
      }

      return {
        text: kept.join("\n"),
        keptCount: kept.length,
        removedCount: removed.length,
        removedLines: removed
      };
    },

    sortLines(text, options = {}) {
      const raw = String(text || "").replace(/\r/g, "");
      const lines = raw.split("\n");
      const mode = options.mode || "alpha";
      const caseSen = !!options.caseSensitive;
      const reverse = !!options.reverse;
      const delimiter = options.delimiter !== undefined ? options.delimiter : "";
      const colNum = options.column ? parseInt(options.column, 10) - 1 : 0;

      function getColValue(line) {
        if (!delimiter) return line;
        const parts = line.split(delimiter);
        return parts[colNum] !== undefined ? parts[colNum] : "";
      }

      if (mode === "random" || mode === "shuffle") {
        for (let i = lines.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [lines[i], lines[j]] = [lines[j], lines[i]];
        }
        return lines.join("\n");
      }

      if (mode === "reverse_order") {
        return lines.reverse().join("\n");
      }

      if (mode === "length") {
        lines.sort((a, b) => {
          const diff = getColValue(a).length - getColValue(b).length;
          return reverse ? -diff : diff;
        });
        return lines.join("\n");
      }

      if (mode === "natural" || mode === "num" || mode === "numeric") {
        lines.sort((a, b) => {
          const valA = getColValue(a);
          const valB = getColValue(b);
          const res = valA.localeCompare(valB, undefined, { numeric: true, sensitivity: caseSen ? "variant" : "base" });
          return reverse ? -res : res;
        });
        return lines.join("\n");
      }

      lines.sort((a, b) => {
        const valA = getColValue(a);
        const valB = getColValue(b);
        let cmp = 0;
        if (caseSen) {
          cmp = valA < valB ? -1 : (valA > valB ? 1 : 0);
        } else {
          cmp = valA.toLowerCase().localeCompare(valB.toLowerCase());
        }
        return reverse ? -cmp : cmp;
      });

      return lines.join("\n");
    },

    generateNumbers(start = 1, end = 100, options = {}) {
      const values = [start, end, options.step ?? (Number(start) <= Number(end) ? 1 : -1)];
      if (values.some(v => !String(v).trim() || !Number.isFinite(Number(v)))) throw new Error('Invalid sequence number');
      // Work in integer ticks to include decimal endpoints without accumulating roundoff.
      const precision = Math.max(0, ...values.map(v => {
        const [mantissa, exponent = 0] = String(Number(v)).split('e');
        return (mantissa.split('.')[1] || '').length - Number(exponent);
      }));
      const scale = 10 ** precision;
      const [s, e, step] = values.map(v => integer(Math.round(Number(v) * scale), 'sequence precision'));
      if (!step || (e - s) * step < 0) throw new Error('Step must be nonzero and point toward the end');
      const count = Math.floor((e - s) / step) + 1;
      if (count > 1000000 || !Number.isSafeInteger(e - s)) throw new Error('Sequence too large (limit 1,000,000)');
      const width = options.pad ? String(Math.floor(Math.max(Math.abs(s), Math.abs(e)) / scale)).length : 0;
      const res = [];
      for (let i = 0; i < count; i++) {
        const n = (s + i * step) / scale;
        const digits = String(Math.abs(n)).split('.');
        digits[0] = digits[0].padStart(width, '0');
        res.push((options.prefix || '') + (n < 0 ? '-' : '') + digits.join('.') + (options.suffix || ''));
      }
      return res.join(options.delimiter ?? '\n');
    },

    numberLines(text, options = {}) {
      const raw = String(text || "").replace(/\r/g, "");
      const lines = raw.split("\n");
      const start = integer(options.start ?? 1, 'start');
      const position = options.position || "left";
      const prefix = options.prefix || "";
      const suffix = options.suffix !== undefined ? options.suffix : ". ";
      const pad = !!options.pad;
      const total = lines.length;
      const autoWidth = String(Math.max(Math.abs(start), Math.abs(start + total - 1))).length;
      const maxDigits = options.width === undefined ? (pad ? autoWidth : 0)
        : integer(options.width, 'width', 1, 1000);

      const res = lines.map((line, idx) => {
        const currentNum = start + idx;
        const formattedNum = formatNumber(currentNum, maxDigits);
        if (position === "right") {
          return line + prefix + formattedNum + suffix;
        } else {
          return prefix + formattedNum + suffix + line;
        }
      });

      return res.join("\n");
    },

    binaryCode(text, mode = "encode", options = {}) {
      const raw = String(text || "");
      const spaces = options.spaces !== false;

      if (mode === "decode" || mode === "binary2text") {
        const bits = raw.replace(/\s/g, '');
        if (/[^01]/.test(bits) || bits.length % 8) throw new Error('Expected whole 8-bit binary bytes');
        const bytes = new Uint8Array(bits.length / 8);
        for (let i = 0; i < bytes.length; i++) bytes[i] = parseInt(bits.slice(i * 8, i * 8 + 8), 2);
        return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes);
      }

      return encodeUtf8(raw).map(b => b.toString(2).padStart(8, '0')).join(spaces ? ' ' : '');
    },

    disemvowel(text, options = {}) {
      const raw = String(text || "").replace(/\r/g, "");
      const vowels = (options.vowels || "aeiouAEIOU").split("");
      const vowelSet = new Set(vowels);
      const res = raw.split("").filter(c => !vowelSet.has(c)).join("");
      return res;
    },

    revowel(disemvoweledWord) {
      const target = this.disemvowel(String(disemvoweledWord || "").toLowerCase().trim());
      if (!target) return [];
      const matches = [];
      for (const word of wordlistArray) {
        if (this.disemvowel(word.toLowerCase()) === target) {
          matches.push(word);
        }
      }
      return matches;
    },

    encryptTEA(text, password) {
      if (!password) throw new Error("Password is required for encryption");
      if (password.length > 16) throw new Error('Legacy TEA supports at most 16 characters. Use encrypt instead.');
      const raw = escape(String(text || "").replace(/\r/g, ""));
      const pass = String(password);

      const k = [0, 0, 0, 0];
      for (let i = 0; i < 4; i++) {
        k[i] = str4ToLong(pass.slice(4 * i, 4 * (i + 1)));
      }

      let encrypted = "";
      const v = [0, 0];
      for (let i = 0; i < raw.length; i += 8) {
        v[0] = str4ToLong(raw.slice(i, i + 4));
        v[1] = str4ToLong(raw.slice(i + 4, i + 8));
        teaCode(v, k);
        encrypted += longToStr4(v[0]) + longToStr4(v[1]);
      }

      const escaped = escCtrlCh(encrypted);
      let b64 = "";
      let i = 0;
      while (i < escaped.length) {
        const c1 = escaped.charCodeAt(i++);
        const c2 = escaped.charCodeAt(i++);
        const c3 = escaped.charCodeAt(i++);
        const enc1 = c1 >> 2;
        const enc2 = ((c1 & 3) << 4) | (c2 >> 4);
        let enc3 = ((c2 & 15) << 2) | (c3 >> 6);
        let enc4 = c3 & 63;
        if (isNaN(c2)) {
          enc3 = enc4 = 64;
        } else if (isNaN(c3)) {
          enc4 = 64;
        }
        b64 += b64chars.charAt(enc1) + b64chars.charAt(enc2) + b64chars.charAt(enc3) + b64chars.charAt(enc4);
      }
      return b64;
    },

    decryptTEA(ciphertext, password) {
      if (!password) throw new Error("Password is required for decryption");
      const clean = String(ciphertext || "").replace(/\s/g, "");
      if (!clean || clean.length % 4 || !/^[A-Za-z0-9+/]+={0,2}$/.test(clean)) throw new Error('Invalid legacy ciphertext');
      const pass = String(password);

      const k = [0, 0, 0, 0];
      for (let i = 0; i < 4; i++) {
        k[i] = str4ToLong(pass.slice(4 * i, 4 * (i + 1)));
      }

      let unb64 = "";
      let i = 0;
      while (i < clean.length) {
        const enc1 = b64chars.indexOf(clean.charAt(i++));
        const enc2 = b64chars.indexOf(clean.charAt(i++));
        const enc3 = b64chars.indexOf(clean.charAt(i++));
        const enc4 = b64chars.indexOf(clean.charAt(i++));

        const c1 = (enc1 << 2) | (enc2 >> 4);
        const c2 = ((enc2 & 15) << 4) | (enc3 >> 2);
        const c3 = ((enc3 & 3) << 6) | enc4;

        unb64 += String.fromCharCode(c1);
        if (enc3 !== 64) unb64 += String.fromCharCode(c2);
        if (enc4 !== 64) unb64 += String.fromCharCode(c3);
      }

      const unescaped = unescCtrlCh(unb64);
      if (unescaped.length % 8) throw new Error('Incomplete legacy ciphertext');
      let decrypted = "";
      const v = [0, 0];
      for (let j = 0; j < unescaped.length; j += 8) {
        v[0] = str4ToLong(unescaped.slice(j, j + 4));
        v[1] = str4ToLong(unescaped.slice(j + 4, j + 8));
        teaDecode(v, k);
        decrypted += longToStr4(v[0]) + longToStr4(v[1]);
      }

      const encoded = decrypted.replace(/\0+$/, "");
      const plain = unescape(encoded);
      if (escape(plain) !== encoded) throw new Error('Incorrect password or damaged legacy ciphertext');
      return plain;
    },

    generatePassword(len = 16) {
      const length = integer(len, 'password length', 4, 65536);
      const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ1234567890!@#$%^&*-+=?";
      let pass = "";
      const random = new Uint8Array(64);
      while (pass.length < length) {
        crypto.getRandomValues(random);
        for (const byte of random) {
          if (byte < 256 - 256 % chars.length) pass += chars[byte % chars.length];
          if (pass.length === length) break;
        }
      }
      return pass;
    },

    reverseFlip(text, mode = "reverse") {
      const raw = String(text || "").replace(/\r/g, "");
      switch (mode.toLowerCase()) {
        case "reverse":
        case "text":
          return graphemes(raw).reverse().join("");
        case "words":
        case "reverse_words":
          return raw.split("\n").map(line => line.split(" ").reverse().join(" ")).join("\n");
        case "letters":
        case "reverse_word_letters":
          return raw.split("\n").map(line => line.split(" ").map(w => graphemes(w).reverse().join("")).join(" ")).join("\n");
        case "flip":
        case "flip_text":
          return raw.split("\n").map(line => {
            return graphemes(line).reverse().map(c => flipTable[c] || c).join("");
          }).join("\n");
        case "upsidedown":
        case "upside_down":
          return graphemes(raw).reverse().map(c => flipTable[c] || c).join("");
        default:
          return graphemes(raw).reverse().join("");
      }
    },

    rot13(text, shift = 13) {
      const raw = String(text || "");
      const s = ((integer(shift, 'shift') % 26) + 26) % 26;
      return raw.replace(/[a-zA-Z]/g, c => {
        const base = c >= "a" && c <= "z" ? 97 : 65;
        return String.fromCharCode(((c.charCodeAt(0) - base + s) % 26) + base);
      });
    },

    scrambleWords(text) {
      const raw = String(text || "");
      return raw.replace(/\b([a-zA-Z])([a-zA-Z]{2,})([a-zA-Z])\b/g, (_, first, middle, last) => {
        const arr = middle.split("");
        for (let i = arr.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return first + arr.join("") + last;
      });
    },

    descrambleWords(text) {
      const raw = String(text || "");
      return raw.replace(/\b([a-zA-Z]+)\b/g, word => {
        const lower = word.toLowerCase();
        if (wordlistSet.has(lower)) return word;
        const sorted = lower.split("").sort().join("");
        if (!anagrams.size) {
          for (const w of wordlistArray) {
            const key = w.split('').sort().join('');
            if (!anagrams.has(key)) anagrams.set(key, w);
          }
        }
        const candidate = anagrams.get(sorted);
        if (candidate) {
          if (word[0] === word[0].toUpperCase()) {
            return candidate.charAt(0).toUpperCase() + candidate.slice(1);
          }
          return candidate;
        }
        return word;
      });
    },

    combinations(items, k = 2, options = {}) {
      const inputArr = Array.isArray(items) ? items : String(items || "").replace(/\r/g, "").split("\n").filter(Boolean);
      const len = inputArr.length;
      const comboSize = integer(k, 'combination size', 1, 1000);
      const repeat = !!options.repeat;
      if (!len || (!repeat && comboSize > len)) throw new Error('Combination size exceeds available items');
      const prefix = options.prefix || "";
      const suffix = options.suffix || "";
      const delimiter = options.delimiter !== undefined ? options.delimiter : "";
      const joinSets = options.joinSets !== undefined ? options.joinSets : "\n";

      const maxLimit = integer(options.maxLimit ?? 10000, 'result limit', 1, 1000000);
      const results = [];

      function combineWithRepeat(prefixArr, depth) {
        if (results.length > maxLimit) return;
        if (depth === comboSize) {
          results.push(prefix + prefixArr.join(delimiter) + suffix);
          return;
        }
        for (let i = 0; i < len; i++) {
          combineWithRepeat([...prefixArr, inputArr[i]], depth + 1);
          if (results.length > maxLimit) return;
        }
      }

      function combineNoRepeat(start, prefixArr) {
        if (results.length > maxLimit) return;
        if (prefixArr.length === comboSize) {
          results.push(prefix + prefixArr.join(delimiter) + suffix);
          return;
        }
        for (let i = start; i <= len - (comboSize - prefixArr.length); i++) {
          combineNoRepeat(i + 1, [...prefixArr, inputArr[i]]);
          if (results.length > maxLimit) return;
        }
      }

      if (repeat) {
        combineWithRepeat([], 0);
      } else {
        combineNoRepeat(0, []);
      }

      if (results.length > maxLimit) throw new Error('More than ' + maxLimit + ' results. Reduce the input size.');
      return results.join(joinSets);
    },

    permutations(items, options = {}) {
      const inputArr = Array.isArray(items) ? items : String(items || "").replace(/\r/g, "").split("\n").filter(Boolean);
      const prefix = options.prefix || "";
      const suffix = options.suffix || "";
      const delimiter = options.delimiter !== undefined ? options.delimiter : "";
      const joinSets = options.joinSets !== undefined ? options.joinSets : "\n";
      const maxLimit = integer(options.maxLimit ?? 10000, 'result limit', 1, 1000000);
      const results = [];

      if (!inputArr.length || inputArr.length > 1000) throw new Error('Expected 1 to 1000 items');
      function permuteHelper(arr, memo = []) {
        if (results.length > maxLimit) return;
        if (arr.length === 0) {
          results.push(prefix + memo.join(delimiter) + suffix);
          return;
        }
        const seen = new Set();
        for (let i = 0; i < arr.length; i++) {
          if (seen.has(arr[i])) continue;
          seen.add(arr[i]);
          const curr = arr.slice();
          const next = curr.splice(i, 1);
          permuteHelper(curr.slice(), memo.concat(next));
          if (results.length > maxLimit) return;
        }
      }

      permuteHelper(inputArr);
      if (results.length > maxLimit) throw new Error('More than ' + maxLimit + ' results. Reduce the input size.');
      return results.join(joinSets);
    },

    randomNumbers(count = 10, min = 1, max = 1000, options = {}) {
      const c = integer(count, 'count', 0, 1000000);
      const low = integer(min, 'minimum');
      const high = integer(max, 'maximum');
      if (low > high) throw new Error('Minimum exceeds maximum');
      const prefix = options.prefix || "";
      const suffix = options.suffix || "";
      const delimiter = options.delimiter !== undefined ? options.delimiter : "\n";
      const pad = !!options.pad;
      const maxLen = String(Math.max(Math.abs(low), Math.abs(high))).length;

      const res = [];
      for (let i = 0; i < c; i++) {
        const val = Math.floor(Math.random() * (high - low + 1)) + low;
        const strVal = formatNumber(val, pad ? maxLen : 0);
        res.push(prefix + strVal + suffix);
      }

      return res.join(delimiter);
    },

    randomStrings(count = 10, length = 14, charset = "", options = {}) {
      const c = Math.max(1, parseInt(count, 10) || 10);
      const len = Math.max(1, parseInt(length, 10) || 14);
      const pool = charset || "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
      const prefix = options.prefix || "";
      const suffix = options.suffix || "";
      const elemDelim = options.elemDelim || "";
      const setDelim = options.setDelim !== undefined ? options.setDelim : "\n";

      const res = [];
      for (let i = 0; i < c; i++) {
        const chars = [];
        for (let j = 0; j < len; j++) {
          chars.push(pool.charAt(Math.floor(Math.random() * pool.length)));
        }
        res.push(prefix + chars.join(elemDelim) + suffix);
      }

      return res.join(setDelim);
    },

    randomizeString(text, delimiter = "") {
      const raw = String(text || "");
      if (delimiter) {
        const tokens = raw.split(delimiter);
        for (let i = tokens.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [tokens[i], tokens[j]] = [tokens[j], tokens[i]];
        }
        return tokens.join(delimiter);
      } else {
        const chars = graphemes(raw);
        for (let i = chars.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [chars[i], chars[j]] = [chars[j], chars[i]];
        }
        return chars.join("");
      }
    },

    extractColumn(text, delimiter = ",", colNum = 1) {
      const raw = String(text || "").replace(/\r/g, "");
      const lines = raw.split("\n");
      const targetCol = Math.max(0, (parseInt(colNum, 10) || 1) - 1);
      const delim = delimiter !== undefined ? delimiter : ",";

      const extracted = lines.map(line => {
        if (!delim) return line[targetCol] || "";
        const parts = line.split(delim);
        return parts[targetCol] !== undefined ? parts[targetCol] : "";
      });

      return extracted.join("\n");
    },

    unicodeConvert(text, format = "html_dec", options = {}) {
      const raw = String(text || "").replace(/\r/g, "");
      const left = options.leftDelim !== undefined ? options.leftDelim : "";
      const right = options.rightDelim !== undefined ? options.rightDelim : "";
      const skipChars = options.skipChars || "";
      const onlyChars = options.onlyChars || "";
      const skipSet = new Set(skipChars);
      const onlySet = onlyChars ? new Set(onlyChars) : null;

      const lines = raw.split("\n");
      const convertedLines = lines.map(line => {
        const out = [];
        for (const char of line) {
          if (skipSet.has(char) || (onlySet && !onlySet.has(char))) {
            out.push(char);
            continue;
          }
          const code = char.codePointAt(0);
          switch (format.toLowerCase()) {
            case "html_dec":
            case "num":
              out.push((left || "&#") + code + (right || ";"));
              break;
            case "html_hex":
            case "hex":
              out.push((left || "&#x") + code.toString(16).toUpperCase() + (right || ";"));
              break;
            case "utf16_hex":
            case "hex16":
              for (let i = 0; i < char.length; i++) {
                out.push((left || "\\u") + padZero(char.charCodeAt(i).toString(16).toUpperCase(), 4) + right);
              }
              break;
            case "utf16_dec":
            case "num16":
              for (let i = 0; i < char.length; i++) out.push(left + char.charCodeAt(i) + right);
              break;
            case "c_source":
            case "hexsource":
              out.push((left || "\\x") + padZero(code.toString(16).toUpperCase(), 2) + (right || ""));
              break;
            case "codepoint":
              out.push("U+" + padZero(code.toString(16).toUpperCase(), 4));
              break;
            default:
              out.push((left || "&#") + code + (right || ";"));
          }
        }
        const separated = /^(codepoint|utf16_dec|num16)$/i.test(format) && !left && !right;
        return out.join(separated ? " " : "");
      });

      return convertedLines.join("\n");
    },

    encodeStringToBytes(text, encoding, options = {}) {
      return encodeStringToBytes(text, encoding, options);
    },

    decodeBytesToString(bytes, encoding, options = {}) {
      return decodeBytesToString(bytes, encoding, options);
    },

    canonicalizeEncoding(name) {
      return canonicalizeEncoding(name);
    },

    urlEncode(text, options = {}) {
      const raw = String(text != null ? text : "");
      const enc = options.encoding ? canonicalizeEncoding(options.encoding) : "UTF-8";
      if (enc === "UTF-8" || enc === "UNICODE") {
        if (options.component === false) {
          return encodeURI(raw);
        }
        return encodeURIComponent(raw);
      }
      const bytes = encodeStringToBytes(raw, enc, options);
      let out = "";
      for (let i = 0; i < bytes.length; i++) {
        const b = bytes[i];
        if (
          (b >= 0x30 && b <= 0x39) ||
          (b >= 0x41 && b <= 0x5A) ||
          (b >= 0x61 && b <= 0x7A) ||
          b === 0x2D || b === 0x2E || b === 0x5F || b === 0x7E
        ) {
          out += String.fromCharCode(b);
        } else {
          out += "%" + (b < 16 ? "0" : "") + b.toString(16).toUpperCase();
        }
      }
      return out;
    },

    urlDecode(text, options = {}) {
      const raw = String(text != null ? text : "");
      const enc = options.encoding ? canonicalizeEncoding(options.encoding) : null;
      if (!enc || enc === "UTF-8" || enc === "UNICODE") {
        try {
          return decodeURIComponent(raw.replace(/\+/g, " "));
        } catch (e) {}
      }
      const targetEnc = enc || detectEncoding(raw);
      return decodeBytesToString(raw.replace(/\+/g, "%20"), targetEnc, options);
    },

    base64Encode(text, options = {}) {
      const raw = String(text != null ? text : "");
      const enc = options.encoding ? canonicalizeEncoding(options.encoding) : "UTF-8";
      if (enc === "UTF-8" || enc === "UNICODE") {
        if (typeof btoa !== "undefined") {
          return btoa(unescape(encodeURIComponent(raw)));
        }
        if (typeof Buffer !== "undefined") {
          return Buffer.from(raw, "utf8").toString("base64");
        }
      }
      const bytes = encodeStringToBytes(raw, enc, options);
      let bin = "";
      for (let i = 0; i < bytes.length; i++) {
        bin += String.fromCharCode(bytes[i]);
      }
      if (typeof btoa !== "undefined") {
        return btoa(bin);
      }
      if (typeof Buffer !== "undefined") {
        return Buffer.from(bin, "binary").toString("base64");
      }
      return "";
    },

    base64Decode(text, options = {}) {
      const raw = String(text ?? '').trim().replace(/^data:[^,]*;base64,/i, '')
        .replace(/\s/g, '').replace(/-/g, '+').replace(/_/g, '/');
      if (!/^[A-Za-z0-9+/]*={0,2}$/.test(raw) || raw.length % 4 === 1 || (raw.includes('=') && raw.length % 4)) {
        throw new Error('Invalid Base64 data or padding');
      }
      const bytes = Uint8Array.from(atob(raw), c => c.charCodeAt(0));
      const enc = canonicalizeEncoding(options.encoding || 'UTF-8');
      if (enc === 'UTF-8' || enc === 'UNICODE') {
        return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes);
      }
      return decodeBytesToString(bytes, enc, options);
    },

    detectEncoding(text) {
      return detectEncoding(text);
    },

    convertEncoding(text, to = "UTF8", from = "AUTO", options = {}) {
      let srcEnc = from ? canonicalizeEncoding(from) : "AUTO";
      if (srcEnc === "AUTO") {
        if (typeof text === "string") {
          let hasOver255 = false;
          for (let i = 0; i < text.length; i++) {
            if (text.charCodeAt(i) > 255) {
              hasOver255 = true;
              break;
            }
          }
          if (hasOver255) {
            srcEnc = "UNICODE";
          } else {
            srcEnc = detectEncoding(text);
          }
        } else {
          srcEnc = detectEncoding(text);
        }
      }
      const dstEnc = to ? canonicalizeEncoding(to) : "UTF-8";
      const format = options.format || "string";

      let unicodeStr = "";
      if (srcEnc === "UNICODE" || srcEnc === "UTF-8") {
        unicodeStr = typeof text === "string" ? text : decodeBytesToString(text, "UTF-8");
      } else {
        unicodeStr = decodeBytesToString(text, srcEnc, options);
      }

      if (dstEnc === "UNICODE" || dstEnc === "UTF-8") {
        if (format === "string") {
          return unicodeStr;
        }
        const encodedBytes = encodeStringToBytes(unicodeStr, "UTF-8", options);
        if (format === "hex") {
          return encodedBytes.map(b => (b < 16 ? "0" : "") + b.toString(16).toUpperCase()).join(" ");
        }
        if (format === "url") {
          return encodeURIComponent(unicodeStr);
        }
        if (format === "base64") {
          if (typeof Buffer !== "undefined") {
            return Buffer.from(unicodeStr, "utf8").toString("base64");
          }
          if (typeof btoa !== "undefined") {
            return btoa(unescape(encodeURIComponent(unicodeStr)));
          }
        }
        if (format === "bytes") {
          return encodedBytes;
        }
        return unicodeStr;
      }

      const encodedBytes = encodeStringToBytes(unicodeStr, dstEnc, options);

      if (format === "hex") {
        return encodedBytes.map(b => (b < 16 ? "0" : "") + b.toString(16).toUpperCase()).join(" ");
      }
      if (format === "url") {
        return encodedBytes.map(b => {
          if (
            (b >= 0x30 && b <= 0x39) ||
            (b >= 0x41 && b <= 0x5A) ||
            (b >= 0x61 && b <= 0x7A) ||
            b === 0x2D || b === 0x2E || b === 0x5F || b === 0x7E
          ) {
            return String.fromCharCode(b);
          }
          return "%" + (b < 16 ? "0" : "") + b.toString(16).toUpperCase();
        }).join("");
      }
      if (format === "base64") {
        let bin = "";
        for (let i = 0; i < encodedBytes.length; i++) bin += String.fromCharCode(encodedBytes[i]);
        if (typeof Buffer !== "undefined") {
          return Buffer.from(bin, "binary").toString("base64");
        }
        if (typeof btoa !== "undefined") {
          return btoa(bin);
        }
      }
      if (format === "bytes") {
        return encodedBytes;
      }

      return encodedBytes.map(b => String.fromCharCode(b)).join("");
    },

    getSupportedEncodings() {
      return [
        {
          category: "Unicode",
          encodings: [
            { id: "UTF-8", name: "UTF-8", aliases: ["UTF8", "UNICODE"] },
            { id: "UTF-16LE", name: "UTF-16 Little Endian", aliases: ["UTF-16", "UTF16LE"] },
            { id: "UTF-16BE", name: "UTF-16 Big Endian", aliases: ["UTF16BE"] },
            { id: "UTF-32LE", name: "UTF-32 Little Endian", aliases: ["UTF-32", "UTF32LE"] },
            { id: "UTF-32BE", name: "UTF-32 Big Endian", aliases: ["UTF32BE"] }
          ]
        },
        {
          category: "Windows Code Pages",
          encodings: [
            { id: "WINDOWS-1252", name: "Windows-1252 (Western European / Latin-1)", aliases: ["CP1252", "WIN1252", "WIN-1252"] },
            { id: "WINDOWS-1250", name: "Windows-1250 (Central / Eastern European)", aliases: ["CP1250", "WIN1250", "WIN-1250"] },
            { id: "WINDOWS-1251", name: "Windows-1251 (Cyrillic)", aliases: ["CP1251", "WIN1251", "WIN-1251"] },
            { id: "WINDOWS-1253", name: "Windows-1253 (Greek)", aliases: ["CP1253", "WIN1253", "WIN-1253"] },
            { id: "WINDOWS-1254", name: "Windows-1254 (Turkish)", aliases: ["CP1254", "WIN1254", "WIN-1254"] },
            { id: "WINDOWS-1255", name: "Windows-1255 (Hebrew)", aliases: ["CP1255", "WIN1255", "WIN-1255"] },
            { id: "WINDOWS-1256", name: "Windows-1256 (Arabic)", aliases: ["CP1256", "WIN1256", "WIN-1256"] },
            { id: "WINDOWS-1257", name: "Windows-1257 (Baltic Rim)", aliases: ["CP1257", "WIN1257", "WIN-1257"] },
            { id: "WINDOWS-1258", name: "Windows-1258 (Vietnamese)", aliases: ["CP1258", "WIN1258", "WIN-1258"] },
            { id: "WINDOWS-874", name: "Windows-874 / CP874 (Thai / TIS-620)", aliases: ["CP874", "WIN874", "TIS-620", "TIS620"] }
          ]
        },
        {
          category: "ISO-8859 Standards",
          encodings: [
            { id: "ISO-8859-1", name: "ISO-8859-1 (Latin-1 Western European)", aliases: ["LATIN1", "LATIN-1", "ISO8859-1"] },
            { id: "ISO-8859-2", name: "ISO-8859-2 (Latin-2 Central European)", aliases: ["LATIN2", "LATIN-2", "ISO8859-2"] },
            { id: "ISO-8859-3", name: "ISO-8859-3 (Latin-3 South European / Maltese)", aliases: ["LATIN3", "LATIN-3", "ISO8859-3"] },
            { id: "ISO-8859-4", name: "ISO-8859-4 (Latin-4 North European)", aliases: ["LATIN4", "LATIN-4", "ISO8859-4"] },
            { id: "ISO-8859-5", name: "ISO-8859-5 (Latin/Cyrillic)", aliases: ["ISO8859-5"] },
            { id: "ISO-8859-6", name: "ISO-8859-6 (Latin/Arabic)", aliases: ["ISO8859-6"] },
            { id: "ISO-8859-7", name: "ISO-8859-7 (Latin/Greek)", aliases: ["ISO8859-7"] },
            { id: "ISO-8859-8", name: "ISO-8859-8 (Latin/Hebrew)", aliases: ["ISO8859-8"] },
            { id: "ISO-8859-9", name: "ISO-8859-9 (Latin-5 Turkish)", aliases: ["LATIN5", "LATIN-5", "ISO8859-9"] },
            { id: "ISO-8859-10", name: "ISO-8859-10 (Latin-6 Nordic)", aliases: ["LATIN6", "LATIN-6", "ISO8859-10"] },
            { id: "ISO-8859-11", name: "ISO-8859-11 (Latin/Thai)", aliases: ["ISO8859-11"] },
            { id: "ISO-8859-13", name: "ISO-8859-13 (Latin-7 Baltic Rim)", aliases: ["LATIN7", "LATIN-7", "ISO8859-13"] },
            { id: "ISO-8859-14", name: "ISO-8859-14 (Latin-8 Celtic)", aliases: ["LATIN8", "LATIN-8", "ISO8859-14"] },
            { id: "ISO-8859-15", name: "ISO-8859-15 (Latin-9 Western European with Euro)", aliases: ["LATIN9", "LATIN-9", "ISO8859-15"] },
            { id: "ISO-8859-16", name: "ISO-8859-16 (Latin-10 South-Eastern European)", aliases: ["LATIN10", "LATIN-10", "ISO8859-16"] }
          ]
        },
        {
          category: "OEM / DOS Code Pages",
          encodings: [
            { id: "CP437", name: "CP437 (IBM PC / MS-DOS US / Box Drawing)", aliases: ["IBM437", "OEM437", "DOS437"] },
            { id: "CP850", name: "CP850 (MS-DOS Latin-1 Western European)", aliases: ["IBM850", "OEM850", "DOS850"] },
            { id: "CP852", name: "CP852 (MS-DOS Latin-2 Central European)", aliases: ["IBM852", "OEM852", "DOS852"] },
            { id: "CP866", name: "CP866 (MS-DOS Cyrillic)", aliases: ["IBM866", "OEM866", "DOS866"] },
            { id: "CP858", name: "CP858 (MS-DOS Latin-1 with Euro)", aliases: ["IBM858", "OEM858"] }
          ]
        },
        {
          category: "Apple Macintosh",
          encodings: [
            { id: "MACINTOSH", name: "Macintosh Roman (Classic Apple Western)", aliases: ["MAC", "MACROMAN", "MAC_ROMAN"] },
            { id: "MAC-CYRILLIC", name: "Macintosh Cyrillic", aliases: ["MACCYRILLIC", "MAC_CYRILLIC"] },
            { id: "MAC-CENTRALEUROPE", name: "Macintosh Central European", aliases: ["MACCENTRALEUROPE", "MAC_CENTRALEUROPE", "MACLATIN2"] }
          ]
        },
        {
          category: "Cyrillic",
          encodings: [
            { id: "KOI8-R", name: "KOI8-R (Russian Internet / RFC 1489)", aliases: ["KOI8R"] },
            { id: "KOI8-U", name: "KOI8-U (Ukrainian Internet / RFC 2319)", aliases: ["KOI8U"] }
          ]
        },
        {
          category: "East Asian (CJK)",
          encodings: [
            { id: "SHIFT_JIS", name: "Shift_JIS / CP932 / Windows-31J (Japanese)", aliases: ["SJIS", "CP932", "WINDOWS-31J"] },
            { id: "EUC-JP", name: "EUC-JP (Japanese Unix)", aliases: ["EUCJP", "EUC_JP"] },
            { id: "ISO-2022-JP", name: "ISO-2022-JP / JIS (Japanese Mail/Internet)", aliases: ["JIS", "ISO2022JP"] },
            { id: "GBK", name: "GBK / CP936 / GB2312 (Simplified Chinese)", aliases: ["CP936", "GB2312"] },
            { id: "BIG5", name: "Big5 / CP950 (Traditional Chinese)", aliases: ["CP950"] },
            { id: "EUC-KR", name: "EUC-KR / CP949 (Korean)", aliases: ["CP949"] }
          ]
        },
        {
          category: "ASCII",
          encodings: [
            { id: "ASCII", name: "US-ASCII (7-bit ANSI X3.4-1986)", aliases: ["US-ASCII", "ISO646"] }
          ]
        }
      ];
    },

    zenkakuHankaku(text, mode = "hankaku") {
      const encObj = typeof Encoding !== "undefined" ? Encoding : (typeof root !== "undefined" && root.Encoding ? root.Encoding : null);
      if (!encObj) return text;
      const raw = String(text || "");
      switch (mode.toLowerCase()) {
        case "hankaku":
        case "to_hankaku":
          return encObj.toHankakuCase(raw);
        case "zenkaku":
        case "to_zenkaku":
          return encObj.toZenkakuCase(raw);
        case "hiragana":
        case "to_hiragana":
          return encObj.toHiraganaCase(raw);
        case "katakana":
        case "to_katakana":
          return encObj.toKatakanaCase(raw);
        case "hankana":
        case "to_hankana":
          return encObj.toHankanaCase(raw);
        case "zenkana":
        case "to_zenkana":
          return encObj.toZenkanaCase(raw);
        case "space_hankaku":
          return encObj.toHankakuSpace(raw);
        case "space_zenkaku":
          return encObj.toZenkakuSpace(raw);
        default:
          return encObj.toHankakuCase(raw);
      }
    },

    punycodeEncode(text, options = {}) {
      const raw = String(text || "");
      const puny = typeof punycode !== "undefined" ? punycode : (typeof root !== "undefined" && root.punycode ? root.punycode : null);
      if (!puny) return raw;

      const lines = raw.replace(/\r/g, "").split("\n");
      const mode = options.mode || (options.domain || options.idn ? "domain" : "auto");

      const converted = lines.map(line => {
        if (!line.trim()) return line;
        if (mode === "raw") {
          return puny.encode(line);
        }
        if (mode === "domain" || mode === "idn" || mode === "ascii") {
          if (/\s/.test(line)) throw new Error('Expected one domain or email per line. Use raw mode for prose.');
          return puny.toASCII(line);
        }
        if (/^(?:[^\s@]+@)?[\p{L}\p{M}\p{N}-]+(?:\.[\p{L}\p{M}\p{N}-]+)+\.?$/u.test(line)) {
          return puny.toASCII(line);
        }
        return puny.encode(line);
      });

      return converted.join("\n");
    },

    punycodeDecode(text, options = {}) {
      const raw = String(text || "");
      const puny = typeof punycode !== "undefined" ? punycode : (typeof root !== "undefined" && root.punycode ? root.punycode : null);
      if (!puny) return raw;

      const lines = raw.replace(/\r/g, "").split("\n");
      const mode = options.mode || (options.domain || options.idn ? "domain" : "auto");

      const converted = lines.map(line => {
        if (!line.trim()) return line;
        if (mode === "raw") {
          try {
            return puny.decode(line);
          } catch (e) {
            return line;
          }
        }
        if (mode === "domain" || mode === "idn" || mode === "unicode") {
          return puny.toUnicode(line);
        }
        if (!/\s/.test(line) && /(^|[.@])xn--/i.test(line)) {
          return puny.toUnicode(line);
        }
        try {
          return puny.decode(line);
        } catch (e) {
          return puny.toUnicode(line);
        }
      });

      return converted.join("\n");
    },

    ucs2Decode(text) {
      const puny = typeof punycode !== "undefined" ? punycode : (typeof root !== "undefined" && root.punycode ? root.punycode : null);
      if (puny && puny.ucs2) {
        return puny.ucs2.decode(String(text || ""));
      }
      const raw = String(text || "");
      const out = [];
      for (const char of raw) {
        out.push(char.codePointAt(0));
      }
      return out;
    },

    ucs2Encode(codePoints) {
      const puny = typeof punycode !== "undefined" ? punycode : (typeof root !== "undefined" && root.punycode ? root.punycode : null);
      if (puny && puny.ucs2) {
        return puny.ucs2.encode(codePoints);
      }
      return String.fromCodePoint(...codePoints);
    },

    diffMaps(map1Input, map2Input, options = {}) {
      let map1, map2;
      try {
        if (typeof map1Input === 'string') {
          const trimmed = map1Input.trim();
          if ((!map2Input || map2Input === '') && trimmed.startsWith('{')) {
            const match = trimmed.match(/^(\{[\s\S]*?\})\s*(\{[\s\S]*?\})$/);
            if (match) {
              map1 = JSON.parse(match[1]);
              map2 = JSON.parse(match[2]);
            } else {
              map1 = JSON.parse(trimmed);
            }
          } else {
            map1 = JSON.parse(trimmed);
          }
        } else {
          map1 = map1Input || {};
        }
      } catch (e) {
        return {
          error: "Invalid JSON input for Map 1: " + e.message,
          isError: true,
          textReport: "Error: Invalid JSON for Map 1 (" + e.message + ")",
          htmlReport: '<span class="c-err">Error: Invalid JSON for Map 1 (' + (e.message || '') + ')</span>'
        };
      }

      if (map2 === undefined) {
        try {
          if (typeof map2Input === 'string') {
            map2 = JSON.parse(map2Input.trim());
          } else {
            map2 = map2Input || {};
          }
        } catch (e) {
          return {
            error: "Invalid JSON input for Map 2: " + e.message,
            isError: true,
            textReport: "Error: Invalid JSON for Map 2 (" + e.message + ")",
            htmlReport: '<span class="c-err">Error: Invalid JSON for Map 2 (' + (e.message || '') + ')</span>'
          };
        }
      }

      const missingInMap2 = Object.create(null);
      const missingInMap1 = Object.create(null);
      const mismatched = Object.create(null);

      function compare(a, b, path) {
        if (a === b) return;
        if (!a || !b || typeof a !== 'object' || typeof b !== 'object' || Array.isArray(a) !== Array.isArray(b)) {
          mismatched[path || '$'] = { expected: a, actual: b };
          return;
        }
        for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
          const next = Array.isArray(a) ? path + '[' + key + ']'
            : /^[\w-]+$/.test(key) ? (path ? path + '.' : '') + key : path + '[' + JSON.stringify(key) + ']';
          if (!Object.hasOwn(a, key)) missingInMap1[next] = b[key];
          else if (!Object.hasOwn(b, key)) missingInMap2[next] = a[key];
          else compare(a[key], b[key], next);
        }
      }
      compare(map1, map2, '');

      const identical = Object.keys(missingInMap2).length === 0 &&
        Object.keys(missingInMap1).length === 0 &&
        Object.keys(mismatched).length === 0;

      let textReport = "";
      if (Object.keys(missingInMap2).length > 0) {
        textReport += `Missing in Map 2:\n${JSON.stringify(missingInMap2, null, 2)}\n\n`;
      }
      if (Object.keys(missingInMap1).length > 0) {
        textReport += `Extra in Map 2:\n${JSON.stringify(missingInMap1, null, 2)}\n\n`;
      }
      if (Object.keys(mismatched).length > 0) {
        textReport += `Mismatched values:\n`;
        for (const key in mismatched) {
          const pair = mismatched[key];
          const expStr = typeof pair.expected === 'object' ? JSON.stringify(pair.expected) : String(pair.expected);
          const actStr = typeof pair.actual === 'object' ? JSON.stringify(pair.actual) : String(pair.actual);
          textReport += `  ${key}: expected "${expStr}", actual "${actStr}"\n`;
        }
        textReport += '\n';
      }
      if (identical) {
        textReport = "Maps are identical!\n";
      }

      function esc(s) {
        return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
      }

      let htmlReport = "";
      if (Object.keys(missingInMap2).length > 0) {
        htmlReport += `<div class="diff-section"><span class="c-err ansi-bold">Missing in Map 2:</span>\n<span class="c-err">${esc(JSON.stringify(missingInMap2, null, 2))}</span></div>\n`;
      }
      if (Object.keys(missingInMap1).length > 0) {
        htmlReport += `<div class="diff-section"><span class="c-accent ansi-bold">Extra in Map 2:</span>\n<span class="c-accent">${esc(JSON.stringify(missingInMap1, null, 2))}</span></div>\n`;
      }
      if (Object.keys(mismatched).length > 0) {
        htmlReport += `<div class="diff-section"><span class="c-user ansi-bold">Mismatched values:</span>\n`;
        for (const key in mismatched) {
          const pair = mismatched[key];
          const expStr = typeof pair.expected === 'object' ? JSON.stringify(pair.expected) : String(pair.expected);
          const actStr = typeof pair.actual === 'object' ? JSON.stringify(pair.actual) : String(pair.actual);
          htmlReport += `  ${esc(key)}: expected "<span class="c-err">${esc(expStr)}</span>", actual "<span class="c-accent">${esc(actStr)}</span>"\n`;
        }
        htmlReport += `</div>\n`;
      }
      if (identical) {
        htmlReport = `<span class="c-accent ansi-bold">✓ Maps are identical!</span>`;
      }

      return {
        missingInMap2,
        missingInMap1,
        mismatched,
        identical,
        diffCount: Object.keys(missingInMap2).length + Object.keys(missingInMap1).length + Object.keys(mismatched).length,
        textReport: textReport.trim(),
        htmlReport
      };
    },

    // Bijoy (SutonnyMJ / ChandrabatiMJ ANSI) -> Unicode Bengali.
    // Based on bijoy_converter.py (glyph table + visual->logical reordering), with fixes
    // found by stress testing: candrabindu no longer jumps into the next syllable,
    // ো/ৌ are always composed (also across a reph or candrabindu), pre-kars only
    // reorder around real consonants, ya-phala after ra uses ZWJ (Unicode's র\u200D্য),
    // standalone half/subscript glyphs and NFKC-damaged PDF text are handled.
    _bijoyTables: null,

    _getBijoyTables() {
      if (this._bijoyTables) return this._bijoyTables;
      // 1. Normalised before lookup: PDF ToUnicode-CMap / WinAnsi-shifted glyphs, and
      //    glyphs that NFKC copy-paste turned into space + combining mark (or Greek mu).
      const pre = {
        "\u2024": "Š", "\u2025": "‹", "\u2027": "‘", "\u2028": "’", "\u2023": "‰", "–": "y",
        " \u0308": "¨", "\u0308": "¨", " \u0304": "¯", "\u0304": "¯", " \u0327": "¸", "\u0327": "¸",
        "μ": "µ"
      };
      // 2. Glyph table, matched longest-first in a single pass (output is never re-scanned).
      const map = {
        "i¨": "র\u200D্য", "ª¨": "্র্য", "¤cÖ": "ম্প্র", "²": "ক্ষ্ম", "°": "ক্ক", "±": "ক্ট",
        "³": "ক্ত", "K¡": "ক্ব", "¯Œ": "স্ক্র", "µ": "ক্র", "K¬": "ক্ল", "¶": "ক্ষ",
        "ÿ": "ক্ষ", "·": "ক্স", "¸": "গু", "¹": "গ্গ", "»": "গ্ধ", "Mœ": "গ্ন",
        "M¥": "গ্ম", "M\u00AD": "গ্ল", "Mø": "গ্ল", "¼": "ঙ্ক", "•¶": "ঙ্ক্ষ", "•ÿ": "ঙ্ক্ষ",
        "•L": "ঙ্খ", "½": "ঙ্গ", "•N": "ঙ্ঘ", "•": "ৈ", "”Q¡": "চ্ছ্ব", "”Q¦": "চ্ছ্ব",
        "”P": "চ্চ", "”Q": "চ্ছ", "”T": "চ্ঞ", "ñ": "শ্ছ", "¾¡": "জ্জ্ব", "¾": "জ্জ",
        "À": "জ্ঝ", "Á": "জ্ঞ", "R¡": "জ্ব", "Â": "ঞ্চ", "Ã": "ঞ্ছ", "Ä": "ঞ্জ",
        "Å": "ঞ্ঝ", "Æ": "ট্ট", "U¡": "ট্ব", "U¥": "ট্ম", "Ç": "ড্ড", "È": "ণ্ট",
        "É": "ণ্ঠ", "Ý": "ন্স", "Ê": "ণ্ড", "Ð": "ণ্ড", "š‘": "ন্তু", "Y^": "ণ্ব",
        "Yœ": "ণ্ণ", "Ë¡": "ত্ত্ব", "Ë": "ত্ত", "Ì": "ত্থ", "Z¥": "ত্ম", "š—¡": "ন্ত্ব",
        "šÍ¡": "ন্ত্ব", "šÍ¦": "ন্ত্ব", "š§": "ন্ম", "Z¡": "ত্ব", "Î": "ত্র", "_¡": "থ্ব",
        "›Ø": "ন্দ্ব", "˜M": "দ্গ", "˜N": "দ্ঘ", "Ï": "দ্দ", "×": "দ্ধ", "˜¡": "দ্ব",
        "Ø": "দ্ব", "™¢": "দ্ভ", "Ù": "দ্ম", "`ª“": "দ্রু", "aŸ": "ধ্ব", "a¥": "ধ্ম",
        "›U": "ন্ট", "Ú": "ন্ঠ", "Û": "ন্ড", "šÍ": "ন্ত", "š—": "ন্ত", "š¿": "ন্ত্র",
        "š’": "ন্থ", "›`": "ন্দ", "Ü": "ন্ধ", "bœ": "ন্ন", "š^": "ন্ব", "b¥": "ন্ম",
        "Þ": "প্ট", "ß": "প্ত", "cœ": "প্ন", "à": "প্প", "cø": "প্ল", "c\u00AD": "প্ল",
        "á": "প্স", "d¬": "ফ্ল", "â": "ব্জ", "ã": "ব্দ", "ä": "ব্ধ", "eŸ": "ব্ব",
        "e\u00AD": "ব্ল", "eø": "ব্ল", "å“": "ভ্রু", "å": "ভ্র", "gœ": "ম্ন", "¤œ": "ম্ন",
        "¤ú": "ম্প", "ç": "ম্ফ", "¤^": "ম্ব", "¤¢": "ম্ভ", "¤£": "ম্ভ্র", "¤§": "ম্ম",
        "¤\u00AD": "ম্ল", "¤ø": "ম্ল", "ªƒ": "্রূ", "i“": "রু", "iæ": "রু", "iƒ": "রূ",
        "é": "ল্ক", "ê": "ল্গ", "ë": "ল্ট", "ì": "ল্ড", "í": "ল্প", "î": "ল্ফ",
        "j¦": "ল্ব", "j¥": "ল্ম", "j\u00AD": "ল্ল", "jø": "ল্ল", "ï": "শু", "ð": "শ্চ",
        "kœ": "শ্ন", "k¦": "শ্ব", "k¥": "শ্ম", "k\u00AD": "শ্ল", "kø": "শ্ল", "¶è": "ক্ষ্ণ",
        "®…": "ষ্ক্র", "®‹": "ষ্ক", "®Œ": "ষ্ক্র", "ó": "ষ্ট", "ô": "ষ্ঠ", "ò": "ষ্ণ",
        "®ú": "ষ্প", "õ": "ষ্ফ", "®§": "ষ্ম", "¯‹": "স্ক", "÷": "স্ট", "ö": "স্খ",
        "¯—": "স্ত", "¯Í": "স্ত", "¯‘": "স্তু", "¯¿": "স্ত্র", "¯’": "স্থ", "mœ": "স্ন",
        "¯ú": "স্প", "ù": "স্ফ", "¯^": "স্ব", "¯§": "স্ম", "¯\u00AD": "স্ল", "¯ø": "স্ল",
        "û": "হু", "nè": "হ্ণ", "nŸ": "হ্ব", "ý": "হ্ন", "þ": "হ্ম", "n¬": "হ্ল",
        "ü": "হৃ", "©": "র্", "Av": "আ", "A": "অ", "B": "ই", "C": "ঈ",
        "D": "উ", "E": "ঊ", "F": "ঋ", "G": "এ", "H": "ঐ", "I": "ও",
        "J": "ঔ", "K": "ক", "L": "খ", "M": "গ", "N": "ঘ", "O": "ঙ",
        "P": "চ", "Q": "ছ", "R": "জ", "S": "ঝ", "T": "ঞ", "U": "ট",
        "V": "ঠ", "W": "ড", "X": "ঢ", "Y": "ণ", "Z": "ত", "_": "থ",
        "`": "দ", "a": "ধ", "b": "ন", "c": "প", "d": "ফ", "e": "ব",
        "f": "ভ", "g": "ম", "h": "য", "i": "র", "j": "ল", "k": "শ",
        "l": "ষ", "m": "স", "n": "হ", "o": "\u09DC", "p": "\u09DD", "q": "\u09DF",
        "r": "ৎ", "0": "০", "1": "১", "2": "২", "3": "৩", "4": "৪",
        "5": "৫", "6": "৬", "7": "৭", "8": "৮", "9": "৯", "v": "া",
        "w": "ি", "x": "ী", "y": "ু", "z": "ু", "æ": "ু", "~": "ূ",
        "‚": "ূ", "„": "ৃ", "…": "ৃ", "‡": "ে", "†": "ে", "‰": "ৈ",
        "ˆ": "ৈ", "Š": "ৗ", "Ñ": "–", "Ô": "‘", "Õ": "’", "|": "।",
        "\\": "॥", "Ò": "“", "Ó": "”", "s": "ং", "t": "ঃ", "u": "ঁ",
        "ª": "্র", "Ö": "্র", "«": "্র", "¨": "্য", "&": "্", "¡": "্ব",
        "¦": "্ব", "Ÿ": "্ব", "œ": "্ন", "§": "্ম",
        // Subscript (phala) glyphs that otherwise only appear inside the pairs above.
        "¥": "্ম", "¬": "্ল", "\u00AD": "্ল", "ø": "্ল", "^": "্ব", "¢": "্ভ",
        "£": "্ভ্র", "è": "্ণ",
        // Half-form glyphs (a consonant + hasanta) followed by something not listed above.
        "¯": "স্", "®": "ষ্", "¤": "ম্", "š": "ন্", "›": "ন্", "˜": "দ্", "™": "দ্"
      };
      const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const keyRe = (obj) => new RegExp(Object.keys(obj).sort((a, b) => b.length - a.length).map(esc).join("|"), "g");
      this._bijoyTables = { pre, preRe: keyRe(pre), map, mapRe: keyRe(map) };
      return this._bijoyTables;
    },

    _bijoyReorder(word) {
      const HASANTA = "্";
      const isJoiner = (c) => c === "\u200C" || c === "\u200D";
      const isConsonant = (c) => {
        if (!c) return false;
        const o = c.charCodeAt(0);
        return (o >= 0x0995 && o <= 0x09B9) || (o >= 0x09DC && o <= 0x09DF);
      };
      const isKar = (c) => "ািীুূৃেৈোৌৗ".includes(c);
      const isDiacritic = (c) => "ঁংঃ".includes(c);
      const isPreKar = (c) => "িেৈ".includes(c);
      const isPostKar = (c) => "াীুূৃৗোৌ".includes(c);

      const chars = Array.from(word);
      let i = 0;
      while (i < chars.length) {
        let n = chars.length;
        // Hasanta typed after a kar/modifier belongs before it.
        if (i > 0 && chars[i] === HASANTA && (isKar(chars[i - 1]) || isDiacritic(chars[i - 1])) && i < n - 1) {
          chars.splice(i - 1, 3, chars[i], chars[i + 1], chars[i - 1]);
        }
        // র + ্ + C (not itself after a hasanta) -> C + র + ্
        n = chars.length;
        if (i > 0 && i < n - 1 && chars[i] === HASANTA && chars[i - 1] === "র" && (i < 2 || chars[i - 2] !== HASANTA) && isConsonant(chars[i + 1])) {
          chars.splice(i - 1, 3, chars[i + 1], chars[i - 1], chars[i]);
        }
        // Visual reph (র্ after the consonant cluster and its kars) -> before the cluster.
        n = chars.length;
        if (i < n - 1 && chars[i] === "র" && chars[i + 1] === HASANTA && (i === 0 || chars[i - 1] !== HASANTA)) {
          let k = i - 1;
          while (k >= 0 && (isKar(chars[k]) || isDiacritic(chars[k]))) k--;
          if (k >= 0 && isConsonant(chars[k])) {
            let start = k;
            while (start >= 2 && chars[start - 1] === HASANTA && isConsonant(chars[start - 2])) start -= 2;
            const reph = chars.slice(i, i + 2);
            const cluster = chars.slice(start, i);
            chars.splice(start, i + 2 - start, ...reph, ...cluster);
            i += 2;
            continue;
          }
        }
        // Pre-base kar (ি ে ৈ) typed before its consonant cluster -> after it.
        n = chars.length;
        if (i < n - 1 && isPreKar(chars[i]) && isConsonant(chars[i + 1])) {
          let j = 1;
          while (i + j < n && isConsonant(chars[i + j])) {
            if (i + j + 1 < n && chars[i + j + 1] === HASANTA) j += 2;
            else if (i + j + 2 < n && isJoiner(chars[i + j + 1]) && chars[i + j + 2] === HASANTA) j += 3;
            else break;
          }
          if (i + j >= n) j = n - 1 - i;
          const cluster = chars.slice(i + 1, i + j + 1);
          const kar = chars[i];
          let extra = 0;
          let rep;
          if (kar === "ে" && i + j + 1 < n && chars[i + j + 1] === "া") { rep = ["ো"]; extra = 1; }
          else if (kar === "ে" && i + j + 1 < n && chars[i + j + 1] === "ৗ") { rep = ["ৌ"]; extra = 1; }
          else rep = [kar];
          chars.splice(i, j + extra + 1, ...cluster, ...rep);
          i += j + 1;
          continue;
        }
        // Candrabindu typed before a post-base kar -> after it. (A pre-base kar after
        // it starts the next syllable, so it is left alone.)
        n = chars.length;
        if (i < n - 1 && chars[i] === "ঁ" && isPostKar(chars[i + 1])) {
          const t = chars[i]; chars[i] = chars[i + 1]; chars[i + 1] = t;
        }
        i++;
      }
      return chars.join("");
    },

    bijoyToUnicode(text) {
      if (!text) return "";
      const t = this._getBijoyTables();
      const s = String(text).replace(t.preRe, (m) => t.pre[m]);
      // Convert word by word: reordering never crosses whitespace, this keeps long
      // documents linear-time, and words that are already Unicode Bengali (mixed
      // input) are passed through instead of being reordered a second time.
      return s.split(/(\s+)/).map((word) => {
        if (!word || /^\s+$/.test(word) || /[\u0980-\u09FF]/.test(word)) return word;
        let w = word.replace(t.mapRe, (m) => t.map[m]);
        w = w.replace(/্{2,}/g, "্");
        w = this._bijoyReorder(w).replace(/্{2,}/g, "্");
        // Compose split o/au-kar (also when a candrabindu or reph separated the halves).
        w = w.replace(/ে(ঁ?)া/g, "ো$1").replace(/ে(ঁ?)ৗ/g, "ৌ$1");
        return w.replace(/অা/g, "আ");
      }).join("");
    },

    unicodeToBijoy(text) {
      if (!text) return "";
      let str = String(text);

      const unicode_to_bijoy_map = {
        "র্ক্ষ্য": "¶¨©", "র্গ্য": "M¨©", "র্গ্র": "MÖ©", "র্ঘ্য": "N¨©", "র্ঙ্গ": "½©", "র্চ্ছ": "”Q©",
        "র্চ্য": "P¨©", "র্জ্ঞ": "Á©", "র্জ্য": "R¨©", "র্জ্ব": "R¡©", "র্ঢ্য": "X¨©", "র্ণ্য": "Y¨©",
        "র্ত্ত": "Ë©", "র্ত্ম": "Z¥©", "র্ত্য": "Z¨©", "র্ত্র": "Î©", "র্ত্ব": "Z¡©", "র্থ্য": "_¨©",
        "র্দ্ধ": "×©", "র্দ্য": "`¨©", "র্দ্র": "`ª©", "র্দ্ব": "Ø©", "র্ধ্ন": "aœ©", "র্ধ্ম": "a¥©",
        "র্ধ্য": "a¨©", "র্ধ্র": "aª©", "র্ধ্ব": "aŸ©", "র্ন্য": "b¨©", "র্ব্র": "eª©", "র্ভ্য": "f¨©",
        "র্ভ্র": "å©", "র্ম্য": "g¨©", "র্ব্য": "e¨©", "র্শ্ব": "k¦©", "র্ষ্ট": "ó©", "র্ষ্ণ": "ò©",
        "র্ষ্ম": "®§©", "র্ষ্য": "l¨©", "র্ষ্ট্র": "óª©", "র্স্ব": "¯^©", "র্হ্য": "n¨©", "র্হ্র": "nª©",

        "চ্ছ্ব": "”Q¡", "জ্জ্ব": "¾¡", "ভ্যু": "fz¨", "ন্ত্ব": "š—¡", "ত্ত্ব": "Ë¡",
        "দ্রু": "`ª“", "ম্ভ্র": "¤£", "ক্ষ্ম": "²", "ক্ষ্ন": "¶œ", "ক্ষ্ণ": "¶è",
        "স্ক্র": "¯Œ", "স্ক": "¯‹", "স্তু": "¯‘", "স্থ": "¯’", "স্ব": "¯^",
        "স্ম": "¯§", "স্ল": "¯ø", "স্ত": "¯Í", "স্ট": "÷", "স্ত্র": "¯¿",
        "স্প": "¯ú", "স্ফ": "ù", "স্খ": "ö", "স্ন": "mœ", "শ্ল": "kø",
        "শ্ম": "k¥", "শ্ব": "k¦", "শ্ন": "kœ", "শ্চ": "ð", "শু": "ï",
        "ষ্প": "®ú", "ষ্ক": "®‹", "ষ্ক্র": "®Œ", "ষ্ণ": "ò", "ষ্ফ": "õ",
        "ষ্ম": "®§", "ষ্ঠ": "ô", "ষ্ট": "ó", "হ্ম": "þ", "হ্ন": "ý",
        "হ্ণ": "nè", "হ্ল": "n¬", "হৃ": "ü", "হু": "û", "ল্ক": "é",
        "ল্গ": "ê", "ল্ট": "ë", "ল্ড": "ì", "ল্প": "í", "ল্ফ": "î",
        "ল্ল": "jø", "ল্ব": "j¦", "ল্ম": "j¥", "প্ল": "cø", "প্প": "à",
        "প্ন": "cœ", "প্ট": "Þ", "প্ত": "ß", "প্স": "á", "ফ্ল": "d¬",
        "ব্জ": "â", "ব্দ": "ã", "ব্ধ": "ä", "ব্ব": "eŸ", "ব্ল": "e­",
        "ভ্র": "å", "ম্ন": "gœ", "ম্প": "¤ú", "ম্ফ": "ç", "ম্ব": "¤^",
        "ম্ভ": "¤¢", "ম্ম": "¤§", "ম্ল": "¤¬", "ন্দ": "›`", "ন্দ্ব": "›Ø",
        "ন্ধ": "Ü", "ন্ন": "bœ", "ন্ব": "š^", "ন্ম": "b¥", "ন্ট": "›U",
        "ন্ঠ": "Ú", "ন্ড": "Û", "ন্ত": "šÍ", "ন্ত্র": "š¿", "ন্থ": "š’",
        "ন্স": "Ý", "দ্গ": "˜M", "দ্ঘ": "˜N", "দ্দ": "Ï", "দ্ধ": "×",
        "দ্ব": "Ø", "দ্ভ": "™¢", "দ্ম": "Ù", "ধ্ব": "aŸ", "ধ্ম": "a¥",
        "ত্ত": "Ë", "ত্থ": "Ì", "ত্ম": "Z¥", "ত্ব": "Z¡", "ত্র": "Î",
        "থ্ব": "_¡", "ট্ট": "Æ", "ট্ব": "U¡", "ট্ম": "U¥", "ড্ড": "Ç",
        "ণ্ট": "È", "ণ্ঠ": "É", "ণ্ড": "Ê", "ণ্ব": "Y^", "চ্চ": "”P",
        "চ্ছ": "”Q", "চ্ঞ": "”T", "জ্জ": "¾", "জ্ঝ": "À", "জ্ঞ": "Á",
        "জ্ব": "R¡", "ঞ্চ": "Â", "ঞ্ছ": "Ã", "ঞ্জ": "Ä", "ঞ্ঝ": "Å",
        "ঙ্ক": "¼", "ঙ্ক্ষ": "•¶", "ঙ্খ": "•L", "ঙ্গ": "½", "ঙ্ঘ": "•N",
        "ক্ক": "°", "ক্ট": "±", "ক্ত": "³", "ক্ব": "K¡", "ক্র": "µ",
        "ক্ল": "K¬", "ক্ষ": "¶", "ক্স": "·", "গু": "¸", "গ্ধ": "»",
        "গ্ন": "Mœ", "গ্ম": "M¥", "গ্ল": "M­", "গ্র": "MÖ", "প্র": "cÖ",
        "ফ্র": "d«", "ব্র": "eª", "শ্র": "kÖ", "হ্র": "nÖ", "দ্র": "`ª",
        "ধ্র": "aª", "ত্র": "Î", "র‌্য": "i¨", "্র্য": "ª¨", "ক্য": "K¨",
        "দ্য": "`¨", "রু": "i“", "রূ": "iƒ", "্যু": "¨y",

        "অ": "A", "আ": "Av", "ই": "B", "ঈ": "C", "উ": "D", "ঊ": "E",
        "ঋ": "F", "এ": "G", "ঐ": "H", "ও": "I", "ঔ": "J",

        "ক": "K", "খ": "L", "গ": "M", "ঘ": "N", "ঙ": "O", "চ": "P",
        "ছ": "Q", "জ": "R", "ঝ": "S", "ঞ": "T", "ট": "U", "ঠ": "V",
        "ড": "W", "ঢ": "X", "ণ": "Y", "ত": "Z", "থ": "_", "দ": "`",
        "ধ": "a", "ন": "b", "প": "c", "ফ": "d", "ব": "e", "ভ": "f",
        "ম": "g", "য": "h", "র": "i", "ল": "j", "শ": "k", "ষ": "l",
        "স": "m", "হ": "n", "ড়": "o", "ঢ়": "p", "য়": "q", "ৎ": "r",
        "ং": "s", "ঃ": "t", "ঁ": "u",

        "া": "v", "ি": "w", "ী": "x", "ু": "y", "ূ": "~", "ৃ": "…",
        "ে": "†", "ৈ": "ˆ", "ৌ": "Š", "্": "&", "্য": "¨", "্র": "ª",
        "্ব": "^", "্ম": "¥",

        "০": "0", "১": "1", "২": "2", "৩": "3", "৪": "4", "৫": "5",
        "৬": "6", "৭": "7", "৮": "8", "৯": "9",

        "।": "|", "—": "Ñ", "‘": "‘", "’": "’", "“": "“", "”": "”"
      };

      str = str.replace(/\u09C7\u09BE/g, "\u09CB");
      str = str.replace(/\u09C7\u09D7/g, "\u09CC");

      str = str.replace(/র্([ক-হড়ঢ়য়](?:্[ক-হড়ঢ়য়])*(?:্[যর্বণন্ম])?)/g, '$1©');

      const clusterRegex = '([ক-হড়ঢ়য়](?:্[ক-হড়ঢ়য়])*(?:্[যর্বণন্ম])?©?)';

      str = str.replace(new RegExp(clusterRegex + '([ঁ]?)ো', 'g'), '†$1$2v');
      str = str.replace(new RegExp(clusterRegex + '([ঁ]?)ৌ', 'g'), '†$1$2Š');
      str = str.replace(new RegExp(clusterRegex + '([ঁ]?)ি', 'g'), 'w$1$2');
      str = str.replace(new RegExp(clusterRegex + '([ঁ]?)ে', 'g'), '†$1$2');
      str = str.replace(new RegExp(clusterRegex + '([ঁ]?)ৈ', 'g'), 'ˆ$1$2');

      const sortedKeys = Object.keys(unicode_to_bijoy_map).sort((a, b) => b.length - a.length);
      for (const key of sortedKeys) {
        const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        str = str.replace(new RegExp(escaped, 'g'), unicode_to_bijoy_map[key]);
      }

      return str;
    },

    convertBijoy(text, mode = "auto") {
      const raw = String(text || "");
      if (!raw) return "";
      if (mode === "ansi2uni" || mode === "bijoy2unicode" || mode === "unicode") {
        return this.bijoyToUnicode(raw);
      }
      if (mode === "uni2ansi" || mode === "unicode2bijoy" || mode === "ansi" || mode === "bijoy") {
        return this.unicodeToBijoy(raw);
      }
      if (/[\u0980-\u09FF]/.test(raw)) {
        return this.unicodeToBijoy(raw);
      }
      return this.bijoyToUnicode(raw);
    },

    longSLanguages: [
      { code: "en", name: "english", desc: "english historical long S (ſ) typography" },
      { code: "fr", name: "français", desc: "french classical orthography" },
      { code: "de", name: "deutsch", desc: "german Fraktur / Antiqua orthography with compound analysis" },
      { code: "es", name: "español", desc: "spanish classical typography" },
      { code: "it", name: "italiano", desc: "italian renaissance & early modern typography" }
    ],

    convertLongS(text, lang = "en", keepUnknownS = false) {
      const raw = String(text !== undefined && text !== null ? text : "");
      if (!raw) return "";

      const normalizedLang = String(lang || "en").toLowerCase().trim();

      const convFn = typeof convertText === "function" ? convertText : (typeof root !== "undefined" && root.convertText ? root.convertText : (typeof globalThis !== "undefined" && globalThis.convertText ? globalThis.convertText : (typeof LongS !== "undefined" && LongS.convertText ? LongS.convertText : null)));
      if (convFn) {
        return convFn(raw, normalizedLang, keepUnknownS);
      }

      // Fallback simple English long-s regex if external script is absent
      const pattern = /(?<!f)s(?=[a-eg-z—])/g;
      return raw.replace(pattern, 'ſ');
    },

    convertEnglishLongS(word) {
      const fn = typeof convertEnglishWord === "function" ? convertEnglishWord : (typeof globalThis !== "undefined" ? globalThis.convertEnglishWord : null);
      return fn ? fn(word) : word;
    },

    convertFrenchLongS(word) {
      const fn = typeof convertFrenchWord === "function" ? convertFrenchWord : (typeof globalThis !== "undefined" ? globalThis.convertFrenchWord : null);
      return fn ? fn(word) : word;
    },

    convertGermanLongS(word, keepUnknownS = false) {
      const fn = typeof convertGermanWord === "function" ? convertGermanWord : (typeof globalThis !== "undefined" ? globalThis.convertGermanWord : null);
      return fn ? fn(word, keepUnknownS) : word;
    },

    convertSpanishLongS(word) {
      const fn = typeof convertSpanishWord === "function" ? convertSpanishWord : (typeof globalThis !== "undefined" ? globalThis.convertSpanishWord : null);
      return fn ? fn(word) : word;
    },

    convertItalianLongS(word) {
      const fn = typeof convertItalianWord === "function" ? convertItalianWord : (typeof globalThis !== "undefined" ? globalThis.convertItalianWord : null);
      return fn ? fn(word) : word;
    },

    diffText(text1Input, text2Input, options = {}) {
      const mode = options.mode || 'line';
      const ignoreCase = options.ignoreCase || false;
      const ignoreWhitespace = options.ignoreWhitespace || false;
      const raw1 = String(text1Input !== undefined && text1Input !== null ? text1Input : '');
      const raw2 = String(text2Input !== undefined && text2Input !== null ? text2Input : '');

      let aTokens = [];
      let bTokens = [];

      if (mode === 'word') {
        aTokens = raw1.match(/\s+|[^\s]+/g) || [];
        bTokens = raw2.match(/\s+|[^\s]+/g) || [];
      } else if (mode === 'char') {
        aTokens = graphemes(raw1);
        bTokens = graphemes(raw2);
      } else {
        aTokens = !raw1 ? [] : raw1.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
        bTokens = !raw2 ? [] : raw2.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
      }

      function norm(str) {
        let s = String(str || '');
        if (ignoreCase) s = s.toLowerCase();
        if (ignoreWhitespace) s = s.replace(/\s+/g, ' ').trim();
        return s;
      }

      const n = aTokens.length;
      const m = bTokens.length;

      if (n === 0 && m === 0) {
        return {
          chunks: [],
          added: 0,
          removed: 0,
          unchanged: 0,
          identical: true,
          textReport: 'Texts are identical!\n',
          htmlReport: '<span class="c-accent ansi-bold">✓ Texts are identical! (0 differences)</span>'
        };
      }

      const a = aTokens.map(norm);
      const b = bTokens.map(norm);
      const chunks = [];
      let addedCount = 0, removedCount = 0, unchangedCount = 0;

      // Bit-parallel LCS. A set bit marks a column where the prefix length increases.
      // Store only the last row. Hirschberg's split reconstructs the actual edits.
      function lengths(x, y) {
        const masks = new Map();
        for (let j = 0; j < y.length; j++) {
          masks.set(y[j], (masks.get(y[j]) || 0n) | (1n << BigInt(j)));
        }
        let row = 0n;
        for (const token of x) {
          const matches = masks.get(token);
          if (!matches) continue;
          const union = matches | row;
          row = union & ~(union - ((row << 1n) | 1n));
        }
        const bits = row.toString(2);
        const result = new Uint32Array(y.length + 1);
        for (let j = 0; j < y.length; j++) result[j + 1] = result[j] + (bits[bits.length - j - 1] === '1' ? 1 : 0);
        return result;
      }

      function keep(i, j) {
        chunks.push({ type: 'unchanged', value: aTokens[i], line1: i + 1, line2: j + 1 });
        unchangedCount++;
      }

      function compare(i, endA, j, endB) {
        while (i < endA && j < endB && a[i] === b[j]) keep(i++, j++);
        const originalEnd = endA;
        while (i < endA && j < endB && a[endA - 1] === b[endB - 1]) {
          endA--;
          endB--;
        }
        if (endA - i > 1 && j < endB) {
          const mid = Math.floor((i + endA) / 2);
          const right = b.slice(j, endB);
          const forward = lengths(a.slice(i, mid), right);
          const backward = lengths(a.slice(mid, endA).reverse(), right.reverse());
          let split = j, best = -1;
          for (let k = j; k <= endB; k++) {
            const score = forward[k - j] + backward[endB - k];
            if (score > best) {
              split = k;
              best = score;
            }
          }
          compare(i, mid, j, split);
          compare(mid, endA, split, endB);
        } else {
          const match = i < endA ? b.slice(j, endB).indexOf(a[i]) + j : -1;
          if (i < endA && match < j) {
            chunks.push({ type: 'removed', value: aTokens[i], line1: i + 1 });
            removedCount++;
          }
          for (; j < endB; j++) {
            if (j === match) keep(i, j);
            else {
              chunks.push({ type: 'added', value: bTokens[j], line2: j + 1 });
              addedCount++;
            }
          }
        }
        while (endA < originalEnd) keep(endA++, endB++);
      }
      compare(0, n, 0, m);

      const identical = (addedCount === 0 && removedCount === 0);

      function esc(s) {
        return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
      }

      let textReport = '';
      if (identical) {
        textReport = '=== text diff report ===\nTexts are identical! (0 differences)\n';
      } else {
        textReport = `--- Text 1 (Original)\n+++ Text 2 (Modified)\n@@ -${n} lines, +${m} lines (diff: +${addedCount}, -${removedCount}) @@\n`;
        if (mode === 'line') {
          for (const chunk of chunks) {
            if (chunk.type === 'added') textReport += `+ ${chunk.value}\n`;
            else if (chunk.type === 'removed') textReport += `- ${chunk.value}\n`;
            else textReport += `  ${chunk.value}\n`;
          }
        } else {
          for (const chunk of chunks) {
            if (chunk.type === 'added') textReport += `[+${chunk.value}]`;
            else if (chunk.type === 'removed') textReport += `[-${chunk.value}]`;
            else textReport += chunk.value;
          }
          textReport += '\n';
        }
      }

      let htmlReport = '';
      if (identical) {
        htmlReport = '<span class="c-accent ansi-bold">✓ Texts are identical! (0 differences)</span>';
      } else {
        htmlReport += `<div class="c-dim" style="margin-bottom:6px;"><span class="c-accent ansi-bold">+${addedCount} added</span>, <span class="c-err ansi-bold">-${removedCount} removed</span>, <span class="c-file">${unchangedCount} unchanged</span></div>\n`;
        htmlReport += '<div class="diff-view" style="font-family:inherit; line-height:1.45;">';
        if (mode === 'line') {
          for (const chunk of chunks) {
            if (chunk.type === 'added') {
              htmlReport += `<div style="color:var(--accent-color); background:rgba(0,255,102,0.08); padding:1px 4px;"><span class="ansi-bold">+</span> ${esc(chunk.value)}</div>`;
            } else if (chunk.type === 'removed') {
              htmlReport += `<div style="color:var(--err-color); background:rgba(255,51,51,0.08); padding:1px 4px;"><span class="ansi-bold">-</span> ${esc(chunk.value)}</div>`;
            } else {
              htmlReport += `<div style="color:var(--dim-color); padding:1px 4px;">  ${esc(chunk.value)}</div>`;
            }
          }
        } else {
          for (const chunk of chunks) {
            if (chunk.type === 'added') {
              htmlReport += `<span style="color:var(--accent-color); background:rgba(0,255,102,0.18); font-weight:bold; padding:0 2px;">+${esc(chunk.value)}</span>`;
            } else if (chunk.type === 'removed') {
              htmlReport += `<span style="color:var(--err-color); background:rgba(255,51,51,0.18); text-decoration:line-through; padding:0 2px;">-${esc(chunk.value)}</span>`;
            } else {
              htmlReport += `<span style="color:var(--text-color);">${esc(chunk.value)}</span>`;
            }
          }
        }
        htmlReport += '</div>';
      }

      return {
        chunks,
        added: addedCount,
        removed: removedCount,
        unchanged: unchangedCount,
        identical,
        textReport: textReport.trim(),
        htmlReport
      };
    },

    /*---- QR Code Generator Engine ----*/
    getQrLib() {
      if (typeof window !== 'undefined' && window.qrcodegen) return window.qrcodegen;
      if (typeof globalThis !== 'undefined' && globalThis.qrcodegen) return globalThis.qrcodegen;
      if (typeof qrcodegen !== 'undefined') return qrcodegen;
      try {
        return require('./qrcodegen');
      } catch (e) {
        return null;
      }
    },

    parseQrEcc(eccStr) {
      const qrc = this.getQrLib();
      if (!qrc || !qrc.QrCode || !qrc.QrCode.Ecc) return null;
      if (!eccStr) return qrc.QrCode.Ecc.MEDIUM;
      if (typeof eccStr === 'object' && eccStr.ordinal !== undefined) return eccStr;
      const s = String(eccStr).toLowerCase().trim();
      if (s === 'low' || s === 'l' || s === '0' || s === '7%') return qrc.QrCode.Ecc.LOW;
      if (s === 'medium' || s === 'med' || s === 'm' || s === '1' || s === '15%') return qrc.QrCode.Ecc.MEDIUM;
      if (s === 'quartile' || s === 'quart' || s === 'q' || s === '2' || s === '25%') return qrc.QrCode.Ecc.QUARTILE;
      if (s === 'high' || s === 'h' || s === '3' || s === '30%') return qrc.QrCode.Ecc.HIGH;
      return qrc.QrCode.Ecc.MEDIUM;
    },

    generateQr(text, options = {}) {
      const qrc = this.getQrLib();
      if (!qrc || !qrc.QrCode) {
        return { error: 'QR Code library (qrcodegen) is not loaded.' };
      }
      try {
        const textStr = (text === undefined || text === null) ? '' : String(text);
        const ecc = this.parseQrEcc(options.ecc || 'medium');
        const minVer = Math.max(1, Math.min(40, parseInt(options.minVersion, 10) || 1));
        const maxVer = Math.max(minVer, Math.min(40, parseInt(options.maxVersion, 10) || 40));
        const mask = (options.mask !== undefined && options.mask !== null && options.mask !== '') ? parseInt(options.mask, 10) : -1;
        const boostEcc = options.boostEcc !== undefined ? Boolean(options.boostEcc) : true;

        let qr;
        if (options.isBinary && (Array.isArray(text) || text instanceof Uint8Array)) {
          qr = qrc.QrCode.encodeBinary(Array.from(text), ecc);
        } else {
          const segs = qrc.QrSegment.makeSegments(textStr);
          qr = qrc.QrCode.encodeSegments(segs, ecc, minVer, maxVer, mask, boostEcc);
        }

        const eccNames = ['Low (~7%)', 'Medium (~15%)', 'Quartile (~25%)', 'High (~30%)'];
        const eccName = eccNames[qr.errorCorrectionLevel.ordinal] || 'Unknown';

        return {
          qr,
          size: qr.size,
          version: qr.version,
          mask: qr.mask,
          ecc: qr.errorCorrectionLevel,
          eccName,
          text: textStr,
          isDark: (x, y) => qr.getModule(x, y)
        };
      } catch (err) {
        return { error: err.message || String(err) };
      }
    },

    generateQrAscii(qr, options = {}) {
      if (!qr) return '';
      const qrObj = qr.qr ? qr.qr : qr;
      if (!qrObj || typeof qrObj.getModule !== 'function') return '';
      const size = qrObj.size;
      const border = (options.border !== undefined) ? parseInt(options.border, 10) : 1;
      const mode = options.mode || 'half';
      const invert = Boolean(options.invert);

      if (mode === 'full') {
        const darkBlock = invert ? '  ' : '██';
        const lightBlock = invert ? '██' : '  ';
        let lines = [];
        for (let y = -border; y < size + border; y++) {
          let line = '';
          for (let x = -border; x < size + border; x++) {
            const isDark = (x >= 0 && x < size && y >= 0 && y < size) ? qrObj.getModule(x, y) : false;
            line += isDark ? darkBlock : lightBlock;
          }
          lines.push(line);
        }
        return lines.join('\n');
      }

      // Compact Half-block mode (2 vertical module rows per terminal line)
      let lines = [];
      for (let y = -border; y < size + border; y += 2) {
        let line = '';
        for (let x = -border; x < size + border; x++) {
          const topDark = (x >= 0 && x < size && y >= 0 && y < size) ? qrObj.getModule(x, y) : false;
          const y2 = y + 1;
          const btmDark = (x >= 0 && x < size && y2 >= 0 && y2 < size) ? qrObj.getModule(x, y2) : false;

          let top = invert ? !topDark : topDark;
          let btm = invert ? !btmDark : btmDark;

          if (top && btm) line += '█';
          else if (top && !btm) line += '▀';
          else if (!top && btm) line += '▄';
          else line += ' ';
        }
        lines.push(line);
      }
      return lines.join('\n');
    },

    generateQrSvg(qr, options = {}) {
      if (!qr) return '';
      const qrObj = qr.qr ? qr.qr : qr;
      if (!qrObj || typeof qrObj.getModule !== 'function') return '';
      const border = (options.border !== undefined && options.border >= 0) ? parseInt(options.border, 10) : 4;
      const lightColor = options.lightColor || '#FFFFFF';
      const darkColor = options.darkColor || '#000000';
      const fullSize = qrObj.size + border * 2;

      let pathD = '';
      for (let y = 0; y < qrObj.size; y++) {
        for (let x = 0; x < qrObj.size; x++) {
          if (qrObj.getModule(x, y)) {
            if (pathD.length > 0) pathD += ' ';
            pathD += `M${x + border},${y + border}h1v1h-1z`;
          }
        }
      }

      return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" version="1.1" viewBox="0 0 ${fullSize} ${fullSize}" stroke="none">
  <rect width="100%" height="100%" fill="${lightColor}"/>
  <path d="${pathD}" fill="${darkColor}"/>
</svg>`;
    },

    generateQrCanvas(qr, options = {}, targetCanvas = null) {
      if (!qr) return null;
      let qrObj = qr.qr ? qr.qr : qr;
      if (!qrObj || typeof qrObj.getModule !== 'function') {
        const gen = this.generateQr(String(qr), options);
        if (gen.error || !gen.qr) return null;
        qrObj = gen.qr;
      }
      const border = Math.max(0, Math.min(100, (options.border !== undefined) ? parseInt(options.border, 10) : 4));
      const lightColor = options.lightColor || options.background || '#FFFFFF';
      const darkColor = options.darkColor || options.color || '#000000';
      const fullModules = qrObj.size + border * 2;

      let dim;
      const targetSize = options.targetSize || options.sizePx || options.maxDim || options.targetWidth || options.targetHeight;
      if (targetSize && targetSize !== 'auto') {
        dim = Math.min(4000, Math.max(32, parseInt(targetSize, 10) || 4000));
      } else {
        const scale = Math.max(1, Math.min(100, parseInt(options.scale, 10) || 8));
        dim = Math.min(4000, Math.max(32, fullModules * scale));
      }

      const canvas = targetCanvas || (typeof document !== 'undefined' ? document.createElement('canvas') : null);
      if (!canvas) return null;

      canvas.width = dim;
      canvas.height = dim;
      const ctx = canvas.getContext('2d');
      if (!ctx) return null;

      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = lightColor;
      ctx.fillRect(0, 0, dim, dim);
      ctx.fillStyle = darkColor;

      const modSize = dim / fullModules;
      for (let y = 0; y < qrObj.size; y++) {
        for (let x = 0; x < qrObj.size; x++) {
          if (qrObj.getModule(x, y)) {
            const startX = Math.round((x + border) * modSize);
            const startY = Math.round((y + border) * modSize);
            const endX = Math.round((x + border + 1) * modSize);
            const endY = Math.round((y + border + 1) * modSize);
            ctx.fillRect(startX, startY, Math.max(1, endX - startX), Math.max(1, endY - startY));
          }
        }
      }
      return canvas;
    },

    generateQrDataUrl(qr, options = {}) {
      const canvas = this.generateQrCanvas(qr, options);
      if (!canvas || !canvas.toDataURL) return '';
      return canvas.toDataURL('image/png');
    },

    /*---- bwip-js Engine (Data Matrix, Aztec, MaxiCode, PDF417) ----*/
    getBwipLib() {
      if (typeof window !== 'undefined' && window.bwipjs) return window.bwipjs;
      if (typeof globalThis !== 'undefined' && globalThis.bwipjs) return globalThis.bwipjs;
      try {
        return require('./bwipjs.min.js');
      } catch (e) {
        return null;
      }
    },

    normalize2DType(type) {
      if (!type) return 'qr';
      const clean = String(type).toLowerCase().replace(/[^a-z0-9]/g, '');
      if (clean === 'qr' || clean === 'qrcode' || clean === 'qrcodegen') return 'qr';
      if (clean === 'microqr' || clean === 'microqrcode' || clean === 'mqr' || clean === 'uqr') return 'microqr';
      if (clean === 'rmqr' || clean === 'rectmicroqr' || clean === 'rectmicroqrcode' || clean === 'rectangularmicroqrcode' || clean === 'rmqrcode') return 'rmqr';
      if (clean === 'datamatrix' || clean === 'dm') return 'datamatrix';
      if (clean === 'aztec' || clean === 'azteccode') return 'aztec';
      if (clean === 'maxicode' || clean === 'maxi') return 'maxicode';
      if (clean === 'dotcode' || clean === 'dot' || clean === 'dot-code' || clean === 'dots') return 'dotcode';
      if (clean === 'hanxin' || clean === 'hanxincode' || clean === 'han-xin' || clean === 'hx') return 'hanxin';
      if (clean === 'mailmark' || clean === 'mailmark2d' || clean === 'cmdm' || clean === 'royalmailmark' || clean === 'royalmailmark2d') return 'mailmark';
      return clean;
    },

    generate2DCode(text, type = 'qr', options = {}) {
      const normType = this.normalize2DType(type);
      if (normType === 'qr') {
        const qrRes = this.generateQr(text, options);
        if (qrRes.error) return qrRes;
        qrRes.type = 'qr';
        qrRes.typeName = 'QR Code';
        return qrRes;
      }

      const bwip = this.getBwipLib();
      if (!bwip) {
        return { error: 'bwip-js library not loaded' };
      }

      let textStr = (text === undefined || text === null) ? '' : String(text);
      if (!textStr.trim()) {
        return { error: 'Payload text cannot be empty' };
      }

      try {
        let bcid = normType;
        if (normType === 'aztec') bcid = 'azteccode';
        else if (normType === 'microqr') bcid = 'microqrcode';
        else if (normType === 'rmqr') bcid = 'rectangularmicroqrcode';

        const bwipOpts = {};
        if (options.scale) bwipOpts.scale = Number(options.scale);
        if (options.padding != null) bwipOpts.padding = Number(options.padding);
        if (options.border != null) bwipOpts.padding = Number(options.border);

        if (normType === 'microqr') {
          if (options.eclevel) {
            let ec = String(options.eclevel).toUpperCase();
            if (ec === 'LOW' || ec === 'L') ec = 'L';
            else if (ec === 'MED' || ec === 'MEDIUM' || ec === 'M') ec = 'M';
            else if (ec === 'QUART' || ec === 'QUARTILE' || ec === 'Q') ec = 'Q';
            bwipOpts.eclevel = ec;
          }
          if (options.version && options.version !== 'auto') {
            let v = String(options.version).toUpperCase();
            if (!v.startsWith('M') && ['1', '2', '3', '4'].includes(v)) v = 'M' + v;
            bwipOpts.version = v;
          }
          if (options.mask != null && parseInt(options.mask, 10) >= 0) {
            bwipOpts.mask = parseInt(options.mask, 10);
          }
          if (options.parsefnc) bwipOpts.parsefnc = true;
        } else if (normType === 'rmqr') {
          if (options.eclevel) {
            let ec = String(options.eclevel).toUpperCase();
            if (ec === 'MED' || ec === 'MEDIUM' || ec === 'M') ec = 'M';
            else if (ec === 'HIGH' || ec === 'H') ec = 'H';
            bwipOpts.eclevel = ec;
          }
          if (options.version && options.version !== 'auto') {
            const vStr = String(options.version).trim();
            const vMatch = vStr.match(/^r?(\d+)[xX](\d+)$/i);
            bwipOpts.version = vMatch ? ('R' + vMatch[1] + 'x' + vMatch[2]) : vStr;
          }
          if (options.parsefnc) bwipOpts.parsefnc = true;

          if (!bwipOpts.version) {
            const rmqrSizes = [
              'R11x27', 'R7x43', 'R13x27', 'R9x43', 'R7x59', 'R11x43', 'R9x59', 'R7x77',
              'R13x43', 'R15x43', 'R11x59', 'R7x99', 'R9x77', 'R17x43', 'R13x59', 'R11x77',
              'R15x59', 'R9x99', 'R7x139', 'R13x77', 'R17x59', 'R11x99', 'R15x77', 'R9x139',
              'R13x99', 'R17x77', 'R15x99', 'R11x139', 'R17x99', 'R13x139', 'R15x139', 'R17x139'
            ];
            for (const s of rmqrSizes) {
              try {
                const testRaw = bwip.raw(bcid, textStr, { ...bwipOpts, version: s });
                if (testRaw && testRaw[0]) {
                  bwipOpts.version = s;
                  break;
                }
              } catch (e) { }
            }
            if (!bwipOpts.version) {
              return { error: 'Payload exceeds maximum capacity of rMQR Code (R17x139)' };
            }
          }
        } else if (normType === 'datamatrix') {
          if (options.shape === 'rect' || options.shape === 'rectangular' || options.shape === 'rectangle') bwipOpts.format = 'rectangle';
          if (options.shape === 'square') bwipOpts.format = 'square';
          if (options.parsefnc) bwipOpts.parsefnc = true;
        } else if (normType === 'aztec') {
          if (options.format) bwipOpts.format = options.format;
          if (options.layers) bwipOpts.layers = parseInt(options.layers, 10);
          if (options.eclevel) bwipOpts.eclevel = parseInt(options.eclevel, 10);
        } else if (normType === 'maxicode') {
          if (options.mode) bwipOpts.mode = parseInt(options.mode, 10);
        } else if (normType === 'dotcode') {
          if (options.columns) bwipOpts.columns = parseInt(options.columns, 10);
          if (options.rows) bwipOpts.rows = parseInt(options.rows, 10);
          if (options.ratio) bwipOpts.ratio = Number(options.ratio);
          if (options.parsefnc) bwipOpts.parsefnc = true;
          if (options.fastfind) bwipOpts.fastfind = true;
        } else if (normType === 'hanxin') {
          if (options.eclevel) {
            let ec = String(options.eclevel).toUpperCase();
            if (ec === '1' || ec === 'LOW' || ec === 'L') ec = 'L1';
            else if (ec === '2' || ec === 'MED' || ec === 'MEDIUM' || ec === 'M') ec = 'L2';
            else if (ec === '3' || ec === 'QUART' || ec === 'QUARTILE' || ec === 'Q') ec = 'L3';
            else if (ec === '4' || ec === 'HIGH' || ec === 'H') ec = 'L4';
            bwipOpts.eclevel = ec;
          }
          if (options.version && parseInt(options.version, 10) > 0) {
            bwipOpts.version = parseInt(options.version, 10);
          }
          if (options.mask && parseInt(options.mask, 10) > 0) {
            bwipOpts.mask = parseInt(options.mask, 10);
          }
          if (options.parsefnc) bwipOpts.parsefnc = true;
        } else if (normType === 'mailmark') {
          bcid = 'mailmark';
          let mType = String(options.type || options.mailmarkType || 'auto').toLowerCase();
          if (mType === 'type7' || mType === '7') mType = '7';
          else if (mType === 'type9' || mType === '9') mType = '9';
          else if (mType === 'type29' || mType === '29') mType = '29';
          else {
            // Auto-select type based on input length
            if (textStr.length > 70) mType = '9';
            else if (textStr.length > 51) mType = '29';
            else mType = '7';
          }
          bwipOpts.type = mType;

          if (!textStr.startsWith('JGB ')) {
            return { error: 'Royal Mail 2D Mailmark must begin with "JGB " identifier' };
          }
          if (textStr.length < 45) {
            textStr = textStr.padEnd(45, ' ');
          }
        }

        if (normType === 'maxicode') {
          const svg = bwip.toSVG({ bcid: 'maxicode', text: textStr, ...bwipOpts });
          return {
            type: 'maxicode',
            typeName: 'MaxiCode',
            text: textStr,
            svg: svg,
            mode: bwipOpts.mode || 4
          };
        }

        const rawList = bwip.raw(bcid, textStr, bwipOpts);
        if (!rawList || !rawList[0]) {
          return { error: `Failed to generate raw matrix for ${normType}` };
        }
        const raw = rawList[0];
        const width = raw.pixx;
        const height = raw.pixy;
        const pixs = raw.pixs;

        const typeNames = {
          microqr: 'Micro QR Code',
          rmqr: 'rMQR Code',
          datamatrix: 'Data Matrix',
          aztec: 'Aztec Code',
          dotcode: 'DotCode',
          hanxin: 'Han Xin Code',
          mailmark: 'Royal Mail 2D Mailmark'
        };

        return {
          type: normType,
          typeName: typeNames[normType] || normType,
          text: textStr,
          size: Math.max(width, height),
          width,
          height,
          pixs,
          raw,
          options: bwipOpts,
          isDark: (x, y) => {
            if (x < 0 || x >= width || y < 0 || y >= height) return false;
            return pixs[y * width + x] === 1;
          }
        };
      } catch (err) {
        return { error: err && err.message ? err.message : String(err) };
      }
    },

    generate2DCodeAscii(res, options = {}) {
      if (!res || res.error) return `[2D Code Error: ${res ? res.error : 'Invalid code'}]`;
      if (res.type === 'qr' || res.qr) {
        return this.generateQrAscii(res, options);
      }

      if (res.type === 'maxicode') {
        const lines = [
          '  (●)  MaxiCode Symbology  (●)',
          'Mode: ' + (res.mode || 4) + ' | Payload: ' + res.text,
          '[Use SVG or Canvas view for MaxiCode hexagon rendering]'
        ];
        return lines.join('\n');
      }

      const width = res.width || res.size;
      const height = res.height || res.size;
      const border = (options.border !== undefined) ? parseInt(options.border, 10) : 1;
      const mode = options.mode || 'half';
      const invert = Boolean(options.invert);

      if (mode === 'full') {
        const darkBlock = invert ? '  ' : '██';
        const lightBlock = invert ? '██' : '  ';
        const lines = [];
        for (let y = -border; y < height + border; y++) {
          let line = '';
          for (let x = -border; x < width + border; x++) {
            line += res.isDark(x, y) ? darkBlock : lightBlock;
          }
          lines.push(line);
        }
        return lines.join('\n');
      }

      // Half-block unicode mode (▀, ▄, █, ' ')
      const fullWidth = width + border * 2;
      const fullHeight = height + border * 2;
      const lines = [];
      for (let y = 0; y < fullHeight; y += 2) {
        let line = '';
        for (let x = 0; x < fullWidth; x++) {
          const modX = x - border;
          const topDark = res.isDark(modX, y - border);
          const botDark = (y + 1 < fullHeight) ? res.isDark(modX, y + 1 - border) : false;
          const top = invert ? !topDark : topDark;
          const bottom = invert ? !botDark : botDark;
          if (top && bottom) line += '█';
          else if (top && !bottom) line += '▀';
          else if (!top && bottom) line += '▄';
          else line += ' ';
        }
        lines.push(line);
      }
      return lines.join('\n');
    },

    generate2DCodeSvg(text, type = 'qr', options = {}) {
      const normType = this.normalize2DType(type);
      if (options && options.logo && options.logo.href) {
        const plain = Object.assign({}, options, { logo: null });
        const base = this.generate2DCodeSvg(text, normType, plain);
        const res = this.generate2DCode(text, normType, plain);
        return res.error ? base : this.applyLogoToSvg(base, normType, res, options);
      }
      if (normType === 'qr') {
        const res = this.generateQr(text, options);
        if (res.error) return `<svg xmlns="http://www.w3.org/2000/svg"><text fill="red">${res.error}</text></svg>`;
        return this.generateQrSvg(res, options);
      }

      const bwip = this.getBwipLib();
      if (!bwip) return `<svg xmlns="http://www.w3.org/2000/svg"><text>bwip-js not loaded</text></svg>`;

      try {
        let bcid = normType;
        if (normType === 'aztec') bcid = 'azteccode';
        else if (normType === 'microqr') bcid = 'microqrcode';
        else if (normType === 'rmqr') bcid = 'rectangularmicroqrcode';

        const bwipOpts = {
          scale: options.scale || 3,
          padding: options.border != null ? options.border : 2,
          backgroundcolor: (options.lightColor || options.background || 'ffffff').replace(/^#/, ''),
          barcolor: (options.darkColor || options.color || '000000').replace(/^#/, '')
        };
        if (normType === 'microqr') {
          if (options.eclevel) {
            let ec = String(options.eclevel).toUpperCase();
            if (ec === 'LOW' || ec === 'L') ec = 'L';
            else if (ec === 'MED' || ec === 'MEDIUM' || ec === 'M') ec = 'M';
            else if (ec === 'QUART' || ec === 'QUARTILE' || ec === 'Q') ec = 'Q';
            bwipOpts.eclevel = ec;
          }
          if (options.version && options.version !== 'auto') {
            let v = String(options.version).toUpperCase();
            if (!v.startsWith('M') && ['1', '2', '3', '4'].includes(v)) v = 'M' + v;
            bwipOpts.version = v;
          }
          if (options.mask != null && parseInt(options.mask, 10) >= 0) {
            bwipOpts.mask = parseInt(options.mask, 10);
          }
          if (options.parsefnc) bwipOpts.parsefnc = true;
        } else if (normType === 'rmqr') {
          if (options.eclevel) {
            let ec = String(options.eclevel).toUpperCase();
            if (ec === 'MED' || ec === 'MEDIUM' || ec === 'M') ec = 'M';
            else if (ec === 'HIGH' || ec === 'H') ec = 'H';
            bwipOpts.eclevel = ec;
          }
          if (options.version && options.version !== 'auto') {
            const vStr = String(options.version).trim();
            const vMatch = vStr.match(/^r?(\d+)[xX](\d+)$/i);
            bwipOpts.version = vMatch ? ('R' + vMatch[1] + 'x' + vMatch[2]) : vStr;
          }
          if (options.parsefnc) bwipOpts.parsefnc = true;

          if (!bwipOpts.version) {
            const rmqrSizes = [
              'R11x27', 'R7x43', 'R13x27', 'R9x43', 'R7x59', 'R11x43', 'R9x59', 'R7x77',
              'R13x43', 'R15x43', 'R11x59', 'R7x99', 'R9x77', 'R17x43', 'R13x59', 'R11x77',
              'R15x59', 'R9x99', 'R7x139', 'R13x77', 'R17x59', 'R11x99', 'R15x77', 'R9x139',
              'R13x99', 'R17x77', 'R15x99', 'R11x139', 'R17x99', 'R13x139', 'R15x139', 'R17x139'
            ];
            for (const s of rmqrSizes) {
              try {
                const testRaw = bwip.raw(bcid, String(text || ' '), { ...bwipOpts, version: s });
                if (testRaw && testRaw[0]) {
                  bwipOpts.version = s;
                  break;
                }
              } catch (e) { }
            }
            if (!bwipOpts.version) bwipOpts.version = 'R17x139';
          }
        } else if (normType === 'datamatrix') {
          if (options.shape === 'rect' || options.shape === 'rectangular' || options.shape === 'rectangle') bwipOpts.format = 'rectangle';
          if (options.shape === 'square') bwipOpts.format = 'square';
          if (options.parsefnc) bwipOpts.parsefnc = true;
        } else if (normType === 'aztec') {
          if (options.format) bwipOpts.format = options.format;
          if (options.layers) bwipOpts.layers = parseInt(options.layers, 10);
          if (options.eclevel) bwipOpts.eclevel = parseInt(options.eclevel, 10);
        } else if (normType === 'maxicode') {
          if (options.mode) bwipOpts.mode = parseInt(options.mode, 10);
        } else if (normType === 'dotcode') {
          if (options.columns) bwipOpts.columns = parseInt(options.columns, 10);
          if (options.rows) bwipOpts.rows = parseInt(options.rows, 10);
          if (options.ratio) bwipOpts.ratio = Number(options.ratio);
          if (options.parsefnc) bwipOpts.parsefnc = true;
          if (options.fastfind) bwipOpts.fastfind = true;
        } else if (normType === 'hanxin') {
          if (options.eclevel) {
            let ec = String(options.eclevel).toUpperCase();
            if (ec === '1' || ec === 'LOW' || ec === 'L') ec = 'L1';
            else if (ec === '2' || ec === 'MED' || ec === 'MEDIUM' || ec === 'M') ec = 'L2';
            else if (ec === '3' || ec === 'QUART' || ec === 'QUARTILE' || ec === 'Q') ec = 'L3';
            else if (ec === '4' || ec === 'HIGH' || ec === 'H') ec = 'L4';
            bwipOpts.eclevel = ec;
          }
          if (options.version && parseInt(options.version, 10) > 0) {
            bwipOpts.version = parseInt(options.version, 10);
          }
          if (options.mask && parseInt(options.mask, 10) > 0) {
            bwipOpts.mask = parseInt(options.mask, 10);
          }
          if (options.parsefnc) bwipOpts.parsefnc = true;
        } else if (normType === 'mailmark') {
          bcid = 'mailmark';
          let mType = String(options.type || options.mailmarkType || '29');
          if (mType === 'type7' || mType === '7') mType = '7';
          else if (mType === 'type9' || mType === '9') mType = '9';
          else mType = '29';
          bwipOpts.type = mType;
        }
        return bwip.toSVG({ bcid, text: String(text || ' '), ...bwipOpts });
      } catch (e) {
        return `<svg xmlns="http://www.w3.org/2000/svg"><text fill="red">${e.message || e}</text></svg>`;
      }
    },

    generate2DCodeCanvas(text, type = 'qr', options = {}, targetCanvas = null) {
      const normType = this.normalize2DType(type);
      if (options && options.logo && options.logo.image) {
        const plain = Object.assign({}, options, { logo: null });
        const base = this.generate2DCodeCanvas(text, normType, plain, targetCanvas);
        const res = base ? this.generate2DCode(text, normType, plain) : null;
        return (base && res && !res.error) ? this.applyLogoToCanvas(base, normType, res, options) : base;
      }
      if (normType === 'qr') {
        const res = this.generateQr(text, options);
        if (res.error) return null;
        return this.generateQrCanvas(res, options, targetCanvas);
      }

      const bwip = this.getBwipLib();
      if (!bwip) return null;
      let canvas = targetCanvas;
      if (!canvas && typeof document !== 'undefined' && document.createElement) {
        canvas = document.createElement('canvas');
      }
      if (!canvas) return null;

      try {
        let bcid = normType;
        if (normType === 'aztec') bcid = 'azteccode';
        else if (normType === 'microqr') bcid = 'microqrcode';
        else if (normType === 'rmqr') bcid = 'rectangularmicroqrcode';

        const padding = options.border != null ? options.border : 2;
        const lightColor = options.lightColor || options.background || '#ffffff';
        const darkColor = options.darkColor || options.color || '#000000';

        const bwipOpts = {
          scale: options.scale || 3,
          padding: padding,
          backgroundcolor: lightColor.replace(/^#/, ''),
          barcolor: darkColor.replace(/^#/, '')
        };
        if (normType === 'microqr') {
          if (options.eclevel) {
            let ec = String(options.eclevel).toUpperCase();
            if (ec === 'LOW' || ec === 'L') ec = 'L';
            else if (ec === 'MED' || ec === 'MEDIUM' || ec === 'M') ec = 'M';
            else if (ec === 'QUART' || ec === 'QUARTILE' || ec === 'Q') ec = 'Q';
            bwipOpts.eclevel = ec;
          }
          if (options.version && options.version !== 'auto') {
            let v = String(options.version).toUpperCase();
            if (!v.startsWith('M') && ['1', '2', '3', '4'].includes(v)) v = 'M' + v;
            bwipOpts.version = v;
          }
          if (options.mask != null && parseInt(options.mask, 10) >= 0) {
            bwipOpts.mask = parseInt(options.mask, 10);
          }
          if (options.parsefnc) bwipOpts.parsefnc = true;
        } else if (normType === 'rmqr') {
          if (options.eclevel) {
            let ec = String(options.eclevel).toUpperCase();
            if (ec === 'MED' || ec === 'MEDIUM' || ec === 'M') ec = 'M';
            else if (ec === 'HIGH' || ec === 'H') ec = 'H';
            bwipOpts.eclevel = ec;
          }
          if (options.version && options.version !== 'auto') {
            const vStr = String(options.version).trim();
            const vMatch = vStr.match(/^r?(\d+)[xX](\d+)$/i);
            bwipOpts.version = vMatch ? ('R' + vMatch[1] + 'x' + vMatch[2]) : vStr;
          }
          if (options.parsefnc) bwipOpts.parsefnc = true;

          if (!bwipOpts.version) {
            const rmqrSizes = [
              'R11x27', 'R7x43', 'R13x27', 'R9x43', 'R7x59', 'R11x43', 'R9x59', 'R7x77',
              'R13x43', 'R15x43', 'R11x59', 'R7x99', 'R9x77', 'R17x43', 'R13x59', 'R11x77',
              'R15x59', 'R9x99', 'R7x139', 'R13x77', 'R17x59', 'R11x99', 'R15x77', 'R9x139',
              'R13x99', 'R17x77', 'R15x99', 'R11x139', 'R17x99', 'R13x139', 'R15x139', 'R17x139'
            ];
            for (const s of rmqrSizes) {
              try {
                const testRaw = bwip.raw(bcid, String(text || ' '), { ...bwipOpts, version: s });
                if (testRaw && testRaw[0]) {
                  bwipOpts.version = s;
                  break;
                }
              } catch (e) { }
            }
            if (!bwipOpts.version) bwipOpts.version = 'R17x139';
          }
        } else if (normType === 'datamatrix') {
          if (options.shape === 'rect' || options.shape === 'rectangular' || options.shape === 'rectangle') bwipOpts.format = 'rectangle';
          if (options.shape === 'square') bwipOpts.format = 'square';
          if (options.parsefnc) bwipOpts.parsefnc = true;
        } else if (normType === 'aztec') {
          if (options.format) bwipOpts.format = options.format;
          if (options.layers) bwipOpts.layers = parseInt(options.layers, 10);
          if (options.eclevel) bwipOpts.eclevel = parseInt(options.eclevel, 10);
        } else if (normType === 'maxicode') {
          if (options.mode) bwipOpts.mode = parseInt(options.mode, 10);
        } else if (normType === 'dotcode') {
          if (options.columns) bwipOpts.columns = parseInt(options.columns, 10);
          if (options.rows) bwipOpts.rows = parseInt(options.rows, 10);
          if (options.ratio) bwipOpts.ratio = Number(options.ratio);
          if (options.parsefnc) bwipOpts.parsefnc = true;
          if (options.fastfind) bwipOpts.fastfind = true;
        } else if (normType === 'hanxin') {
          if (options.eclevel) {
            let ec = String(options.eclevel).toUpperCase();
            if (ec === '1' || ec === 'LOW' || ec === 'L') ec = 'L1';
            else if (ec === '2' || ec === 'MED' || ec === 'MEDIUM' || ec === 'M') ec = 'L2';
            else if (ec === '3' || ec === 'QUART' || ec === 'QUARTILE' || ec === 'Q') ec = 'L3';
            else if (ec === '4' || ec === 'HIGH' || ec === 'H') ec = 'L4';
            bwipOpts.eclevel = ec;
          }
          if (options.version && parseInt(options.version, 10) > 0) {
            bwipOpts.version = parseInt(options.version, 10);
          }
          if (options.mask && parseInt(options.mask, 10) > 0) {
            bwipOpts.mask = parseInt(options.mask, 10);
          }
          if (options.parsefnc) bwipOpts.parsefnc = true;
        } else if (normType === 'mailmark') {
          bcid = 'mailmark';
          let mType = String(options.type || options.mailmarkType || '29');
          if (mType === 'type7' || mType === '7') mType = '7';
          else if (mType === 'type9' || mType === '9') mType = '9';
          else mType = '29';
          bwipOpts.type = mType;
        }

        const targetSize = options.targetSize || options.sizePx || options.maxDim || options.targetWidth || options.targetHeight;
        if (targetSize && targetSize !== 'auto') {
          const T = Math.min(4000, Math.max(32, parseInt(targetSize, 10) || 4000));

          if (normType === 'maxicode') {
            const scale = Math.min(36, Math.max(1, Math.floor(T / 112)));
            bwip.toCanvas(canvas, { bcid: 'maxicode', text: String(text || ' '), ...bwipOpts, scale });
            return canvas;
          }

          const rawList = bwip.raw(bcid, String(text || ' '), bwipOpts);
          if (rawList && rawList[0]) {
            const raw = rawList[0];
            const width = raw.pixx;
            const height = raw.pixy;
            const M_w = width + padding * 2;
            const M_h = height + padding * 2;

            let canvasWidth, canvasHeight;
            if (M_w >= M_h) {
              canvasWidth = T;
              canvasHeight = Math.max(1, Math.round(T * (M_h / M_w)));
            } else {
              canvasHeight = T;
              canvasWidth = Math.max(1, Math.round(T * (M_w / M_h)));
            }
            canvasWidth = Math.min(4000, canvasWidth);
            canvasHeight = Math.min(4000, canvasHeight);

            canvas.width = canvasWidth;
            canvas.height = canvasHeight;
            const ctx = canvas.getContext('2d');
            if (ctx) {
              ctx.imageSmoothingEnabled = false;
              ctx.fillStyle = lightColor.startsWith('#') ? lightColor : '#' + lightColor;
              ctx.fillRect(0, 0, canvasWidth, canvasHeight);
              ctx.fillStyle = darkColor.startsWith('#') ? darkColor : '#' + darkColor;

              const modSizeX = canvasWidth / M_w;
              const modSizeY = canvasHeight / M_h;
              const pixs = raw.pixs;

              for (let y = 0; y < height; y++) {
                for (let x = 0; x < width; x++) {
                  if (pixs[y * width + x] === 1) {
                    const startX = Math.round((x + padding) * modSizeX);
                    const startY = Math.round((y + padding) * modSizeY);
                    const endX = Math.round((x + padding + 1) * modSizeX);
                    const endY = Math.round((y + padding + 1) * modSizeY);
                    ctx.fillRect(startX, startY, Math.max(1, endX - startX), Math.max(1, endY - startY));
                  }
                }
              }
              return canvas;
            }
          }
        }

        bwip.toCanvas(canvas, { bcid, text: String(text || ' '), ...bwipOpts });
        return canvas;
      } catch (e) {
        return null;
      }
    },

    generate2DCodeDataUrl(text, type = 'qr', options = {}) {
      const canvas = this.generate2DCodeCanvas(text, type, options);
      if (!canvas || !canvas.toDataURL) return '';
      return canvas.toDataURL('image/png');
    },

    /*---- Logo / custom image overlay ----
     * A logo hides modules in the middle of the symbol, so it only works on symbologies whose error
     * correction can rebuild the hidden data. Caps below are fractions of the symbol width (the side
     * of the cleared square) and were measured with real decoders (zxing-cpp, OpenCV) on randomly
     * filled symbols, then reduced by ~25% as a safety margin:
     *   QR  - hidden square decoded up to ~19% (L), 29% (M), 29% (Q), 40% (H) of the width in the
     *         worst case tested, so the caps are 14 / 21 / 22 / 30 %.
     *   Data Matrix - decoded up to 25-37% of the width, cap 22 %.
     * Everything else is refused, with the reason (see logoUnsupportedReasons).
     */
    logoCaps: {
      qr: [0.14, 0.21, 0.22, 0.30],
      datamatrix: 0.22
    },

    logoUnsupportedReasons: {
      aztec: 'the centre of an Aztec code is its finder bullseye, so a logo there makes it unreadable',
      maxicode: 'the centre of a MaxiCode is its finder bullseye, so a logo there makes it unreadable',
      microqr: 'Micro QR has too little error correction (only 3 modules or so could be hidden)',
      rmqr: 'rMQR is only 7-17 modules high with little error correction, so a logo would not fit',
      dotcode: 'it could not be verified (no DotCode decoder was available to test scanning with a logo)',
      hanxin: 'it could not be verified (no Han Xin decoder was available to test scanning with a logo)',
      mailmark: 'Royal Mail 2D Mailmark is a regulated postal format with fixed sizes'
    },

    logoSupport(type) {
      const t = this.normalize2DType(type);
      if (this.logoCaps[t] !== undefined) return { supported: true, reason: '' };
      return { supported: false, reason: this.logoUnsupportedReasons[t] || 'this symbology has no safe place for a logo' };
    },

    /* Works out where the logo goes, in module units, for a symbol w x h modules.
     * logo: { size: % of the symbol width (default 20), padding: clear modules around the image (default 1),
     *         width/height: natural pixel size of the image (for its aspect ratio) }
     * eccOrdinal: 0-3 (L, M, Q, H) for QR. Returns { ok, rect, img, maxPercent, ... } or { ok:false, reason }. */
    getLogoPlan(type, w, h, eccOrdinal, logo = {}) {
      const t = this.normalize2DType(type);
      const sup = this.logoSupport(t);
      if (!sup.supported) return { ok: false, reason: sup.reason };
      const cap = t === 'qr'
        ? this.logoCaps.qr[Math.max(0, Math.min(3, parseInt(eccOrdinal, 10) || 0))]
        : this.logoCaps[t];
      const base = Math.min(w, h);
      const maxSide = Math.floor(base * cap);
      const maxPercent = Math.floor(cap * 100);
      let pad = parseInt(logo.padding, 10);
      if (!(pad >= 0)) pad = 1;
      pad = Math.min(3, pad);
      const minInner = 3;
      if (maxSide - 2 * pad < minInner) {
        return { ok: false, maxPercent, maxSide, reason: `the symbol is too small to hide a logo (only ${maxSide}x${maxSide} modules are safe); use a higher error-correction level or less text` };
      }
      const sizePct = Number(logo.size) > 0 ? Number(logo.size) : 20;
      let side = Math.max(minInner + 2 * pad, Math.round(base * sizePct / 100));
      const clamped = side > maxSide;
      side = Math.min(side, maxSide);

      const nw = Number(logo.width) > 0 ? Number(logo.width) : 1;
      const nh = Number(logo.height) > 0 ? Number(logo.height) : 1;
      const aspect = nw / nh;
      const parityUp = (n, total) => ((total - n) % 2 === 0 ? n : n + 1);

      // The hole may be a rectangle, but its AREA is held to the square's: what the error correction has to
      // rebuild depends on how many modules are hidden, not on their shape (checked with real decoders on
      // holes up to 4:1). Neither side may exceed twice the square's side.
      let cw = 0, ch = 0;
      for (let ih = 2 * side - 2 * pad; ih >= minInner; ih -= 0.25) {
        const iw = ih * aspect;
        const tw = parityUp(Math.ceil(iw + 2 * pad), w);
        const th = parityUp(Math.ceil(ih + 2 * pad), h);
        if (tw * th <= side * side && tw <= 2 * side && th <= 2 * side && tw < w && th < h) { cw = tw; ch = th; break; }
      }
      if (!cw) return { ok: false, maxPercent, maxSide, reason: 'no logo size fits inside the safe area of this symbol' };

      const boxW = cw - 2 * pad, boxH = ch - 2 * pad;
      const iw = Math.min(boxW, boxH * aspect);
      const ih = iw / aspect;
      return {
        ok: true,
        clamped,
        maxPercent,
        maxSide,
        maxCoverage: (maxSide * maxSide) / (w * h),
        rect: { x: (w - cw) / 2, y: (h - ch) / 2, w: cw, h: ch },
        img: { x: (w - iw) / 2, y: (h - ih) / 2, w: iw, h: ih },
        coverage: (cw * ch) / (w * h)
      };
    },

    _logoLight(options) {
      const c = String(options.lightColor || options.background || '#ffffff');
      return c.startsWith('#') ? c : '#' + c;
    },

    _hexToRgb(hex) {
      let h = String(hex).replace(/^#/, '');
      if (h.length === 3) h = h.split('').map(ch => ch + ch).join('');
      const n = parseInt(h, 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    },

    applyLogoToSvg(svg, type, res, options = {}) {
      const logo = options.logo;
      if (!logo || !logo.href || typeof svg !== 'string') return svg;
      const t = this.normalize2DType(type);
      const w = res.width || res.size, h = res.height || res.size;
      const plan = this.getLogoPlan(t, w, h, res.ecc ? res.ecc.ordinal : 0, logo);
      if (!plan.ok) return svg;

      // where the symbol sits inside the svg: ox/oy = top-left of the first module, mx/my = module size
      let ox, oy, mx, my;
      if (t === 'qr') {
        const border = (options.border !== undefined && options.border >= 0) ? parseInt(options.border, 10) : 4;
        ox = oy = border;
        mx = my = 1;
      } else {
        // bwip-js sizes its padding differently from its modules, so read the real extent from the path
        const d = (svg.match(/<path[^>]*\sd="([^"]+)"/) || [])[1];
        if (!d) return svg;
        const xs = [], ys = [];
        d.replace(/[ML]\s*(-?[\d.]+)[\s,]+(-?[\d.]+)/g, (m, x, y) => { xs.push(parseFloat(x)); ys.push(parseFloat(y)); return m; });
        if (!xs.length) return svg;
        const minX = Math.min.apply(null, xs), maxX = Math.max.apply(null, xs);
        const minY = Math.min.apply(null, ys), maxY = Math.max.apply(null, ys);
        mx = (maxX - minX) / w;
        my = (maxY - minY) / h;
        ox = minX;
        oy = minY;
        if (!(mx > 0 && my > 0)) return svg;
      }
      const f = (n) => String(Math.round(n * 1000) / 1000);
      const r = plan.rect, im = plan.img;
      const href = String(logo.href).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
      const frag =
        `\n  <rect x="${f(ox + r.x * mx)}" y="${f(oy + r.y * my)}" width="${f(r.w * mx)}" height="${f(r.h * my)}" fill="${this._logoLight(options)}"/>` +
        `\n  <image x="${f(ox + im.x * mx)}" y="${f(oy + im.y * my)}" width="${f(im.w * mx)}" height="${f(im.h * my)}" preserveAspectRatio="xMidYMid meet" xmlns:xlink="http://www.w3.org/1999/xlink" xlink:href="${href}"/>\n`;
      const idx = svg.lastIndexOf('</svg>');
      return idx < 0 ? svg : svg.slice(0, idx) + frag + svg.slice(idx);
    },

    applyLogoToCanvas(canvas, type, res, options = {}) {
      const logo = options.logo;
      if (!canvas || !logo || !logo.image) return canvas;
      const t = this.normalize2DType(type);
      const w = res.width || res.size, h = res.height || res.size;
      const plan = this.getLogoPlan(t, w, h, res.ecc ? res.ecc.ordinal : 0, logo);
      if (!plan.ok) return canvas;
      const ctx = canvas.getContext('2d');
      if (!ctx) return canvas;

      const border = options.border != null ? parseInt(options.border, 10) : (t === 'qr' ? 4 : 2);
      const targetSize = options.targetSize || options.sizePx || options.maxDim || options.targetWidth || options.targetHeight;
      const sized = t === 'qr' || (targetSize && targetSize !== 'auto');
      let ox, oy, mx, my;
      if (sized) {
        // same layout the generators use: border modules around the symbol, stretched to the canvas
        mx = canvas.width / (w + 2 * border);
        my = canvas.height / (h + 2 * border);
        ox = border * mx;
        oy = border * my;
      } else {
        // bwip-js drew it at its own scale: find the symbol by looking for dark pixels
        const light = this._hexToRgb(this._logoLight(options));
        const dark = this._hexToRgb(options.darkColor || options.color || options.barcolor || '#000000');
        const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        let minX = Infinity, minY = Infinity, maxX = -1, maxY = -1;
        for (let y = 0; y < canvas.height; y++) {
          for (let x = 0; x < canvas.width; x++) {
            const i = (y * canvas.width + x) * 4;
            const dl = Math.abs(data[i] - light[0]) + Math.abs(data[i + 1] - light[1]) + Math.abs(data[i + 2] - light[2]);
            const dd = Math.abs(data[i] - dark[0]) + Math.abs(data[i + 1] - dark[1]) + Math.abs(data[i + 2] - dark[2]);
            if (dd < dl) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
            }
          }
        }
        if (maxX < 0) return canvas;
        mx = (maxX - minX + 1) / w;
        my = (maxY - minY + 1) / h;
        ox = minX;
        oy = minY;
      }
      const r = plan.rect, im = plan.img;
      const x0 = Math.round(ox + r.x * mx), x1 = Math.round(ox + (r.x + r.w) * mx);
      const y0 = Math.round(oy + r.y * my), y1 = Math.round(oy + (r.y + r.h) * my);
      ctx.fillStyle = this._logoLight(options);
      ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
      ctx.imageSmoothingEnabled = true;
      try { ctx.imageSmoothingQuality = 'high'; } catch (e) { /* older engines */ }
      try {
        ctx.drawImage(logo.image, ox + im.x * mx, oy + im.y * my, im.w * mx, im.h * my);
      } catch (e) { /* image not drawable (e.g. an svg without a size in some browsers): leave the cleared box */ }
      return canvas;
    },

    getBarcodeLib() {
      if (typeof window !== 'undefined' && window.JsBarcode) return window.JsBarcode;
      if (typeof globalThis !== 'undefined' && globalThis.JsBarcode) return globalThis.JsBarcode;
      try {
        return require('./jsbarcode.min.js');
      } catch (e) {
        return null;
      }
    },

    encodeMailmark4S(input) {
      return encodeMailmark4State(input);
    },

    normalizeBarcodeFormat(format) {
      if (!format) return 'CODE128';
      const clean = String(format).toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (clean === 'UPCA' || clean === 'UPC') return 'UPC';
      if (clean === 'UPCE') return 'UPCE';
      if (clean === 'EAN13' || clean === 'EAN') return 'EAN13';
      if (clean === 'EAN8') return 'EAN8';
      if (clean === 'EAN5') return 'EAN5';
      if (clean === 'EAN2') return 'EAN2';
      if (clean === 'CODE39') return 'CODE39';
      if (clean === 'CODE128') return 'CODE128';
      if (clean === 'CODE128A') return 'CODE128A';
      if (clean === 'CODE128B') return 'CODE128B';
      if (clean === 'CODE128C') return 'CODE128C';
      if (clean === 'ITF14') return 'ITF14';
      if (clean === 'ITF') return 'ITF';
      if (clean === 'MSI10') return 'MSI10';
      if (clean === 'MSI11') return 'MSI11';
      if (clean === 'MSI1010') return 'MSI1010';
      if (clean === 'MSI1110') return 'MSI1110';
      if (clean === 'MSI') return 'MSI';
      if (clean === 'PHARMACODE') return 'pharmacode';
      if (clean === 'CODABAR') return 'codabar';
      if (clean === 'CODE93' || clean === 'CODE93FULLASCII') return 'CODE93';
      if (clean === 'PDF417' || clean === 'COMPACTPDF417' || clean === 'PDF417TRUNC') return 'pdf417';
      if (clean === 'MICROPDF417') return 'micropdf417';
      if (clean === 'POSTNET' || clean === 'USPSPOSTNET') return 'postnet';
      if (clean === 'PLANET' || clean === 'USPSPLANET') return 'planet';
      if (clean === 'ONECODE' || clean === 'INTELLIGENTMAIL' || clean === 'IMB' || clean === 'USPS4CB' || clean === 'USPSIMB' || clean === 'USPSONECODE') return 'onecode';
      if (clean === 'RM4SCC' || clean === 'ROYALMAIL' || clean === 'ROYALMAIL4STATE') return 'rm4scc';
      if (clean === 'KIX' || clean === 'KIXCODE' || clean === 'DUTCHPOST' || clean === 'POSTNL') return 'kix';
      if (clean === 'MAILMARK4S' || clean === 'MAILMARK4STATE' || clean === 'MAILMARKC' || clean === 'MAILMARKL' || clean === 'ROYALMAILMARK4S') return 'mailmark4s';
      if (clean === 'MAILMARK2D' || clean === 'ROYALMAILMARK2D' || clean === 'CMDM') return 'mailmark2d';
      if (clean === 'MAILMARK' || clean === 'ROYALMAILMARK') return 'mailmark4s';
      return format;
    },

    generateBarcode(text, options = {}) {
      const format = this.normalizeBarcodeFormat(options.format || 'CODE128');

      if (typeof text !== 'string') text = String(text != null ? text : '');
      if (!text.trim()) {
        return { error: 'Barcode input cannot be empty' };
      }

      if (format === 'pdf417' || format === 'micropdf417') {
        const bwip = this.getBwipLib();
        if (!bwip) return { error: 'bwip-js library not loaded' };
        try {
          const bcid = format;
          const bwipOpts = {};
          if (options.columns) bwipOpts.columns = parseInt(options.columns, 10);
          if (options.rows) bwipOpts.rows = parseInt(options.rows, 10);
          if (options.eclevel !== undefined && options.eclevel !== null && options.eclevel !== '') bwipOpts.eclevel = parseInt(options.eclevel, 10);
          if (options.compact) bwipOpts.compact = true;
          const rawList = bwip.raw(bcid, text, bwipOpts);
          if (!rawList || !rawList[0]) return { error: `Failed to generate ${format}` };
          const raw = rawList[0];
          const width = raw.pixx;
          const height = raw.pixy;
          const pixs = raw.pixs;
          let totalBinary = '';
          for (let i = 0; i < pixs.length; i++) {
            totalBinary += pixs[i] ? '1' : '0';
          }
          return {
            text,
            format: format.toUpperCase(),
            is2dBarcode: true,
            width,
            height,
            pixs,
            raw,
            options: Object.assign({}, options, { format: format.toUpperCase() }),
            binary: totalBinary,
            totalModules: pixs.length,
            isDark: (x, y) => {
              if (x < 0 || x >= width || y < 0 || y >= height) return false;
              return pixs[y * width + x] === 1;
            }
          };
        } catch (e) {
          return { error: e.message || String(e) };
        }
      }

      if (format === 'postnet' || format === 'planet') {
        const rawText = text.trim();
        const digits = rawText.replace(/[\s-]/g, '');
        if (!/^\d+$/.test(digits)) {
          return { error: `${format.toUpperCase()} input must contain digits (0-9) only` };
        }

        let payloadDigits = digits;
        if (format === 'postnet') {
          if (digits.length === 6 || digits.length === 10 || digits.length === 12) {
            let sum = 0;
            for (let i = 0; i < digits.length - 1; i++) sum += parseInt(digits[i], 10);
            const expectedCheck = (10 - (sum % 10)) % 10;
            if (parseInt(digits[digits.length - 1], 10) === expectedCheck) {
              payloadDigits = digits.slice(0, -1);
            } else {
              return { error: `POSTNET must be 5, 9, or 11 digits (got ${digits.length} with invalid check digit)` };
            }
          } else if (digits.length !== 5 && digits.length !== 9 && digits.length !== 11) {
            return { error: `POSTNET requires 5 (ZIP), 9 (ZIP+4), or 11 (Delivery Point) numeric digits (got ${digits.length})` };
          }
        } else {
          // planet
          if (digits.length === 12 || digits.length === 14) {
            let sum = 0;
            for (let i = 0; i < digits.length - 1; i++) sum += parseInt(digits[i], 10);
            const expectedCheck = (10 - (sum % 10)) % 10;
            if (parseInt(digits[digits.length - 1], 10) === expectedCheck) {
              payloadDigits = digits.slice(0, -1);
            } else {
              return { error: `PLANET must be 11 or 13 digits (got ${digits.length} with invalid check digit)` };
            }
          } else if (digits.length !== 11 && digits.length !== 13) {
            return { error: `PLANET requires 11 or 13 numeric digits (got ${digits.length})` };
          }
        }

        let sum = 0;
        for (let i = 0; i < payloadDigits.length; i++) {
          sum += parseInt(payloadDigits[i], 10);
        }
        const check = (10 - (sum % 10)) % 10;
        const allDigits = payloadDigits + check;

        const POSTNET_PATTERNS = {
          '0': [1, 1, 0, 0, 0],
          '1': [0, 0, 0, 1, 1],
          '2': [0, 0, 1, 0, 1],
          '3': [0, 0, 1, 1, 0],
          '4': [0, 1, 0, 0, 1],
          '5': [0, 1, 0, 1, 0],
          '6': [0, 1, 1, 0, 0],
          '7': [1, 0, 0, 0, 1],
          '8': [1, 0, 0, 1, 0],
          '9': [1, 0, 1, 0, 0]
        };

        const PLANET_PATTERNS = {
          '0': [0, 0, 1, 1, 1],
          '1': [1, 1, 1, 0, 0],
          '2': [1, 1, 0, 1, 0],
          '3': [1, 1, 0, 0, 1],
          '4': [1, 0, 1, 1, 0],
          '5': [1, 0, 1, 0, 1],
          '6': [1, 0, 0, 1, 1],
          '7': [0, 1, 1, 1, 0],
          '8': [0, 1, 1, 0, 1],
          '9': [0, 1, 0, 1, 1]
        };

        const patterns = format === 'postnet' ? POSTNET_PATTERNS : PLANET_PATTERNS;
        const bars = [1];
        for (let i = 0; i < allDigits.length; i++) {
          bars.push(...patterns[allDigits[i]]);
        }
        bars.push(1);

        const totalBinary = bars.join('');
        const opts = Object.assign({
          format: format.toUpperCase(),
          width: options.width != null ? Number(options.width) : 2,
          height: options.height != null ? Number(options.height) : 80,
          displayValue: options.displayValue !== false,
          text: options.text,
          textAlign: options.textAlign || 'center',
          textPosition: options.textPosition || 'bottom',
          fontSize: options.fontSize != null ? Number(options.fontSize) : 16,
          background: options.background || '#ffffff',
          lineColor: options.lineColor || '#000000',
          margin: options.margin != null ? Number(options.margin) : 10
        }, options);

        return {
          text: rawText,
          format: format.toUpperCase(),
          isPostal: true,
          isHeightModulated: true,
          bars,
          payloadDigits,
          allDigits,
          checkDigit: check,
          options: opts,
          binary: totalBinary,
          totalModules: bars.length
        };
      }

      if (format === 'onecode' || format === 'rm4scc' || format === 'kix') {
        const bwip = this.getBwipLib();
        if (!bwip) return { error: 'bwip-js library not loaded' };

        let cleanText = '';
        let bcid = format;
        let displayName = format.toUpperCase();

        if (format === 'onecode') {
          bcid = 'onecode';
          displayName = 'INTELLIGENT_MAIL';
          cleanText = text.replace(/[\s\-\.]/g, '');
          if (!/^\d+$/.test(cleanText)) {
            return { error: 'Intelligent Mail input must contain digits (0-9) only' };
          }
          if (cleanText.length !== 20 && cleanText.length !== 25 && cleanText.length !== 29 && cleanText.length !== 31) {
            return { error: `Intelligent Mail requires 20, 25, 29, or 31 numeric digits (got ${cleanText.length})` };
          }
        } else if (format === 'rm4scc') {
          bcid = 'royalmail';
          displayName = 'RM4SCC';
          cleanText = text.replace(/[\s\-\(\)]/g, '').toUpperCase();
          if (!cleanText) {
            return { error: 'RM4SCC input cannot be empty' };
          }
          if (!/^[A-Z0-9]+$/.test(cleanText)) {
            return { error: 'RM4SCC must contain uppercase letters and digits (A-Z, 0-9) only' };
          }
        } else if (format === 'kix') {
          bcid = 'kix';
          displayName = 'KIX';
          cleanText = text.replace(/[\s\-]/g, '').toUpperCase();
          if (!cleanText) {
            return { error: 'KIX Code input cannot be empty' };
          }
          if (!/^[A-Z0-9]+$/.test(cleanText)) {
            return { error: 'KIX Code must contain uppercase letters and digits (A-Z, 0-9) only' };
          }
        }

        try {
          const rawList = bwip.raw(bcid, cleanText, {});
          if (!rawList || !rawList[0] || !rawList[0].bhs) {
            return { error: `Failed to encode ${displayName}` };
          }

          const raw = rawList[0];
          const maxH = Math.max(...raw.bhs);
          const bars = [];
          const states = [];

          for (let i = 0; i < raw.bhs.length; i++) {
            const h = raw.bhs[i];
            const b = raw.bbs[i];
            const hasAsc = (b + h) >= maxH * 0.95;
            const hasDesc = b < 0.01;
            let state = 'T';
            if (hasAsc && hasDesc) state = 'F';
            else if (hasAsc) state = 'A';
            else if (hasDesc) state = 'D';

            states.push(state);
            bars.push({ state, hasAsc, hasDesc, h, b });
          }

          const opts = Object.assign({
            format: displayName,
            width: options.width != null ? Number(options.width) : 2,
            height: options.height != null ? Number(options.height) : 60,
            displayValue: options.displayValue !== false,
            text: options.text,
            textAlign: options.textAlign || 'center',
            textPosition: options.textPosition || 'bottom',
            fontSize: options.fontSize != null ? Number(options.fontSize) : 16,
            background: options.background || '#ffffff',
            lineColor: options.lineColor || '#000000',
            margin: options.margin != null ? Number(options.margin) : 10
          }, options);

          return {
            text: text.trim(),
            cleanText,
            format: displayName,
            isPostal: true,
            is4State: true,
            states,
            bars,
            raw,
            options: opts,
            binary: states.join(''),
            totalModules: states.length
          };
        } catch (e) {
          return { error: e.message || String(e) };
        }
      }

      if (format === 'mailmark2d') {
        const res2d = this.generate2DCode(text, 'mailmark', options);
        if (res2d && !res2d.error) {
          res2d.is2dBarcode = true;
          res2d.format = 'MAILMARK2D';
        }
        return res2d;
      }

      if (format === 'mailmark4s') {
        const textStr = String(text != null ? text : '');
        if (textStr.trim().startsWith('JGB ')) {
          const res2d = this.generate2DCode(textStr, 'mailmark', options);
          if (res2d && !res2d.error) {
            res2d.is2dBarcode = true;
            res2d.format = 'MAILMARK2D';
          }
          return res2d;
        }

        const rawInput = textStr.trim();
        if (!rawInput) {
          return { error: 'Royal Mail Mailmark 4-state input cannot be empty' };
        }

        const encoded = encodeMailmark4State(rawInput);
        if (encoded.error) {
          return { error: encoded.error };
        }

        const states = encoded.bars.split('');
        const bars = [];
        for (let i = 0; i < states.length; i++) {
          const s = states[i];
          const hasAsc = (s === 'A' || s === 'F');
          const hasDesc = (s === 'D' || s === 'F');
          bars.push({ state: s, hasAsc, hasDesc });
        }

        const opts = Object.assign({
          format: 'MAILMARK4S',
          width: options.width != null ? Number(options.width) : 2,
          height: options.height != null ? Number(options.height) : 60,
          displayValue: options.displayValue !== false,
          text: options.text,
          textAlign: options.textAlign || 'center',
          textPosition: options.textPosition || 'bottom',
          fontSize: options.fontSize != null ? Number(options.fontSize) : 16,
          background: options.background || '#ffffff',
          lineColor: options.lineColor || '#000000',
          margin: options.margin != null ? Number(options.margin) : 10
        }, options);

        return {
          text: rawInput,
          cleanText: encoded.text,
          format: 'MAILMARK4S',
          variant: encoded.variant,
          isPostal: true,
          is4State: true,
          states,
          bars,
          options: opts,
          binary: states.join(''),
          totalModules: states.length
        };
      }

      const lib = this.getBarcodeLib();
      if (!lib) {
        return { error: 'JsBarcode library not loaded' };
      }

      const dataObj = {};
      const opts = Object.assign({
        format: format,
        width: options.width != null ? Number(options.width) : 2,
        height: options.height != null ? Number(options.height) : 100,
        displayValue: options.displayValue !== false,
        text: options.text,
        fontOptions: options.fontOptions || '',
        font: options.font || 'monospace',
        textAlign: options.textAlign || 'center',
        textPosition: options.textPosition || 'bottom',
        textMargin: options.textMargin != null ? Number(options.textMargin) : 2,
        fontSize: options.fontSize != null ? Number(options.fontSize) : 20,
        background: options.background || '#ffffff',
        lineColor: options.lineColor || '#000000',
        margin: options.margin != null ? Number(options.margin) : 10,
        flat: !!options.flat,
        ean128: !!options.ean128,
        mod43: !!options.mod43
      }, options);
      opts.format = format;

      try {
        lib(dataObj, text, opts);
        if (!dataObj.encodings || dataObj.encodings.length === 0) {
          return { error: `Failed to generate encodings for format ${format}` };
        }

        let totalBinary = '';
        for (const enc of dataObj.encodings) {
          if (enc && enc.data) totalBinary += enc.data;
        }

        return {
          text,
          format,
          options: opts,
          encodings: dataObj.encodings,
          binary: totalBinary,
          totalModules: totalBinary.length
        };
      } catch (err) {
        const message = err?.message || String(err);
        if (/not a valid input|invalid input/i.test(message)) {
          return { error: format + ': ' + (/[^\x00-\x7f]/.test(text)
            ? 'Unsupported characters. Use a QR code for Unicode text.'
            : 'Check the character set, length and check digit.') };
        }
        return { error: message };
      }
    },

    generateBarcodeAscii(barcodeResult, options = {}) {
      let res = barcodeResult;
      if (typeof barcodeResult === 'string') {
        res = this.generateBarcode(barcodeResult, options);
      }
      if (!res || res.error) {
        return `[Barcode Error: ${res ? res.error : 'Invalid barcode'}]`;
      }

      if (res.is2dBarcode) {
        const width = res.width;
        const height = res.height;
        const border = (options.margin !== undefined) ? Math.min(parseInt(options.margin, 10), 4) : 1;
        const fullWidth = width + border * 2;
        const fullHeight = height + border * 2;
        const lines = [];
        for (let y = 0; y < fullHeight; y += 2) {
          let line = '';
          for (let x = 0; x < fullWidth; x++) {
            const modX = x - border;
            const top = res.isDark(modX, y - border);
            const bot = (y + 1 < fullHeight) ? res.isDark(modX, y + 1 - border) : false;
            if (top && bot) line += '█';
            else if (top && !bot) line += '▀';
            else if (!top && bot) line += '▄';
            else line += ' ';
          }
          lines.push(line);
        }
        if (res.options.displayValue !== false && options.displayValue !== false) {
          lines.push('');
          lines.push('  ' + res.text);
        }
        return lines.join('\n');
      }

      if (res.is4State) {
        const height = Math.max(3, Math.min(20, Number(options.height || 6)));
        const quietZone = Math.max(0, options.margin != null ? Number(options.margin) : 2);
        const quietSpaces = ' '.repeat(quietZone);
        const states = res.states || (res.bars ? res.bars.map(b => b.state) : []);
        const barChar = options.barChar || '█';
        const spaceChar = ' ';
        const hTrack = Math.max(1, Math.round(height / 3));
        const hAsc = Math.floor((height - hTrack) / 2);
        const lines = [];

        for (let y = 0; y < height; y++) {
          let line = '';
          for (let i = 0; i < states.length; i++) {
            const s = states[i];
            let isDark = false;
            if (y < hAsc) {
              isDark = (s === 'A' || s === 'F');
            } else if (y < hAsc + hTrack) {
              isDark = true;
            } else {
              isDark = (s === 'D' || s === 'F');
            }
            line += (isDark ? barChar : spaceChar) + spaceChar;
          }
          lines.push(quietSpaces + line.trimEnd() + quietSpaces);
        }

        if (res.options.displayValue !== false && options.displayValue !== false) {
          const rawText = res.options.text || res.text;
          const labelText = String(rawText);
          const totalWidth = (states.length * 2 - 1) + (quietZone * 2);
          let paddedText = labelText;
          if (labelText.length < totalWidth) {
            const leftPad = Math.floor((totalWidth - labelText.length) / 2);
            paddedText = ' '.repeat(leftPad) + labelText;
          }
          if (res.options.textPosition === 'top') {
            lines.unshift(paddedText);
            lines.unshift('');
          } else {
            lines.push('');
            lines.push(paddedText);
          }
        }
        return lines.join('\n');
      }

      if (res.isPostal || res.isHeightModulated) {
        const height = Math.max(2, Math.min(20, Number(options.height || 6)));
        const quietZone = Math.max(0, options.margin != null ? Number(options.margin) : 2);
        const quietSpaces = ' '.repeat(quietZone);
        const bars = res.bars || [];
        const barChar = options.barChar || '█';
        const spaceChar = ' ';
        const shortHeight = Math.max(1, Math.round(height * 0.4));
        const lines = [];

        for (let y = 0; y < height; y++) {
          let line = '';
          for (let i = 0; i < bars.length; i++) {
            const isTall = bars[i] === 1;
            const isVisible = isTall || (y >= height - shortHeight);
            line += (isVisible ? barChar : spaceChar) + spaceChar;
          }
          lines.push(quietSpaces + line.trimEnd() + quietSpaces);
        }

        if (res.options.displayValue !== false && options.displayValue !== false) {
          const rawText = res.options.text || res.text;
          const labelText = String(rawText);
          const totalWidth = (bars.length * 2 - 1) + (quietZone * 2);
          let paddedText = labelText;
          if (labelText.length < totalWidth) {
            const leftPad = Math.floor((totalWidth - labelText.length) / 2);
            paddedText = ' '.repeat(leftPad) + labelText;
          }
          if (res.options.textPosition === 'top') {
            lines.unshift(paddedText);
            lines.unshift('');
          } else {
            lines.push('');
            lines.push(paddedText);
          }
        }
        return lines.join('\n');
      }

      const height = Math.max(2, Math.min(20, Number(options.height || 6)));
      const quietZone = Math.max(0, options.margin != null ? Number(options.margin) : 2);
      const quietSpaces = ' '.repeat(quietZone);
      const binary = res.binary;
      const barChar = options.barChar || '█';
      const spaceChar = ' ';

      let barLine = '';
      for (let i = 0; i < binary.length; i++) {
        barLine += binary[i] === '1' ? barChar : spaceChar;
      }

      const lines = [];
      for (let h = 0; h < height; h++) {
        lines.push(quietSpaces + barLine + quietSpaces);
      }

      if (res.options.displayValue !== false && options.displayValue !== false) {
        const rawText = res.options.text || res.text;
        const textStr = String(rawText);
        const totalWidth = barLine.length + (quietZone * 2);
        let paddedText = textStr;
        if (textStr.length < totalWidth) {
          const leftPad = Math.floor((totalWidth - textStr.length) / 2);
          paddedText = ' '.repeat(leftPad) + textStr;
        }
        if (res.options.textPosition === 'top') {
          lines.unshift(paddedText);
          lines.unshift('');
        } else {
          lines.push('');
          lines.push(paddedText);
        }
      }

      return lines.join('\n');
    },

    generateBarcodeSvg(text, options = {}) {
      const format = this.normalizeBarcodeFormat(options.format || 'CODE128');

      if (format === 'mailmark2d') {
        return this.generate2DCodeSvg(text, 'mailmark', options);
      }

      if (format === 'pdf417' || format === 'micropdf417') {
        const bwip = this.getBwipLib();
        if (bwip) {
          try {
            const bwipOpts = {
              scale: options.width || 2,
              height: options.height ? Math.round(options.height / 8) : 10,
              padding: options.margin != null ? options.margin : 10,
              backgroundcolor: (options.background || 'ffffff').replace(/^#/, ''),
              barcolor: (options.lineColor || '000000').replace(/^#/, '')
            };
            if (options.columns) bwipOpts.columns = parseInt(options.columns, 10);
            if (options.rows) bwipOpts.rows = parseInt(options.rows, 10);
            if (options.eclevel !== undefined && options.eclevel !== null && options.eclevel !== '') bwipOpts.eclevel = parseInt(options.eclevel, 10);
            if (options.compact) bwipOpts.compact = true;
            return bwip.toSVG({
              bcid: format,
              text: String(text || ' '),
              ...bwipOpts
            });
          } catch (e) {
            return `<svg xmlns="http://www.w3.org/2000/svg"><text fill="red">${e.message || e}</text></svg>`;
          }
        }
      }

      if (format === 'postnet' || format === 'planet') {
        const res = this.generateBarcode(text, options);
        if (res.error) return `<svg xmlns="http://www.w3.org/2000/svg"><text fill="red">${res.error}</text></svg>`;

        const barWidth = Math.max(1, options.width != null ? Number(options.width) : 2);
        const barSpacing = Math.max(1, Math.round(barWidth * 1.5));
        const height = Math.max(10, options.height != null ? Number(options.height) : 60);
        const shortHeight = Math.max(4, Math.round(height * 0.4));
        const margin = options.margin != null ? Number(options.margin) : 10;
        const background = options.background || '#ffffff';
        const lineColor = options.lineColor || '#000000';
        const displayValue = options.displayValue !== false;
        const fontSize = Math.max(8, options.fontSize != null ? Number(options.fontSize) : 16);
        const textPosition = options.textPosition || 'bottom';
        const textAlign = options.textAlign || 'center';

        const bars = res.bars;
        const totalBars = bars.length;
        const barAreaWidth = (totalBars - 1) * (barWidth + barSpacing) + barWidth;
        const textPadding = displayValue ? (fontSize + 10) : 0;
        const svgWidth = barAreaWidth + (margin * 2);
        const svgHeight = height + (margin * 2) + textPadding;

        const barTop = (displayValue && textPosition === 'top') ? margin + fontSize + 6 : margin;
        const baseline = barTop + height;

        let rects = '';
        for (let i = 0; i < totalBars; i++) {
          const isTall = bars[i] === 1;
          const bh = isTall ? height : shortHeight;
          const bx = margin + i * (barWidth + barSpacing);
          const by = baseline - bh;
          rects += `<rect x="${bx}" y="${by}" width="${barWidth}" height="${bh}" fill="${lineColor}" />`;
        }

        let textTag = '';
        if (displayValue) {
          let textX = svgWidth / 2;
          let textAnchor = 'middle';
          if (textAlign === 'left') {
            textX = margin;
            textAnchor = 'start';
          } else if (textAlign === 'right') {
            textX = svgWidth - margin;
            textAnchor = 'end';
          }
          const textY = (textPosition === 'top') ? margin + fontSize : baseline + fontSize + 4;
          textTag = `<text x="${textX}" y="${textY}" font-family="monospace" font-size="${fontSize}" font-weight="bold" text-anchor="${textAnchor}" fill="${lineColor}">${res.text}</text>`;
        }

        return `<svg xmlns="http://www.w3.org/2000/svg" width="${svgWidth}" height="${svgHeight}" viewBox="0 0 ${svgWidth} ${svgHeight}"><rect width="${svgWidth}" height="${svgHeight}" fill="${background}" /><g>${rects}</g>${textTag}</svg>`;
      }

      if (format === 'onecode' || format === 'rm4scc' || format === 'kix' || format === 'mailmark4s') {
        const res = this.generateBarcode(text, options);
        if (res.error) return `<svg xmlns="http://www.w3.org/2000/svg"><text fill="red">${res.error}</text></svg>`;
        if (res.is2dBarcode) {
          return this.generate2DCodeSvg(text, 'mailmark', options);
        }

        const barWidth = Math.max(1, options.width != null ? Number(options.width) : 2);
        const barSpacing = Math.max(1, Math.round(barWidth * 1.3));
        const height = Math.max(12, options.height != null ? Number(options.height) : 60);
        const margin = options.margin != null ? Number(options.margin) : 10;
        const background = options.background || '#ffffff';
        const lineColor = options.lineColor || '#000000';
        const displayValue = options.displayValue !== false;
        const fontSize = Math.max(8, options.fontSize != null ? Number(options.fontSize) : 16);
        const textPosition = options.textPosition || 'bottom';
        const textAlign = options.textAlign || 'center';

        const hAsc = Math.round(height * 0.36);
        const hTrack = Math.round(height * 0.28);
        const hDesc = height - hAsc - hTrack;

        const states = res.states || (res.bars ? res.bars.map(b => b.state) : []);
        const totalBars = states.length;
        const barAreaWidth = (totalBars - 1) * (barWidth + barSpacing) + barWidth;
        const textPadding = displayValue ? (fontSize + 10) : 0;
        const svgWidth = barAreaWidth + (margin * 2);
        const svgHeight = height + (margin * 2) + textPadding;

        const barTop = (displayValue && textPosition === 'top') ? margin + fontSize + 6 : margin;

        let rects = '';
        for (let i = 0; i < totalBars; i++) {
          const s = states[i];
          const hasAsc = (s === 'A' || s === 'F');
          const hasDesc = (s === 'D' || s === 'F');
          const yRel = hasAsc ? 0 : hAsc;
          const barH = (hasAsc && hasDesc) ? height : (hasAsc ? (hAsc + hTrack) : (hasDesc ? (hTrack + hDesc) : hTrack));
          const bx = margin + i * (barWidth + barSpacing);
          const by = barTop + yRel;
          rects += `<rect x="${bx}" y="${by}" width="${barWidth}" height="${barH}" fill="${lineColor}" />`;
        }

        let textTag = '';
        if (displayValue) {
          let textX = svgWidth / 2;
          let textAnchor = 'middle';
          if (textAlign === 'left') {
            textX = margin;
            textAnchor = 'start';
          } else if (textAlign === 'right') {
            textX = svgWidth - margin;
            textAnchor = 'end';
          }
          const textY = (textPosition === 'top') ? margin + fontSize : barTop + height + fontSize + 4;
          textTag = `<text x="${textX}" y="${textY}" font-family="monospace" font-size="${fontSize}" font-weight="bold" text-anchor="${textAnchor}" fill="${lineColor}">${res.text}</text>`;
        }

        return `<svg xmlns="http://www.w3.org/2000/svg" width="${svgWidth}" height="${svgHeight}" viewBox="0 0 ${svgWidth} ${svgHeight}"><rect width="${svgWidth}" height="${svgHeight}" fill="${background}" /><g>${rects}</g>${textTag}</svg>`;
      }

      const lib = this.getBarcodeLib();
      if (!lib) return `<svg xmlns="http://www.w3.org/2000/svg"><text>JsBarcode not loaded</text></svg>`;

      if (typeof document !== 'undefined' && document.createElementNS) {
        try {
          const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
          const opts = Object.assign({}, options, { format });
          lib(svg, text, opts);
          return svg.outerHTML || new XMLSerializer().serializeToString(svg);
        } catch (e) {
          // Fall through to pure data fallback
        }
      }

      const res = this.generateBarcode(text, options);
      if (res.error) return `<svg xmlns="http://www.w3.org/2000/svg"><text fill="red">${res.error}</text></svg>`;

      const width = options.width || 2;
      const height = options.height || 100;
      const margin = options.margin != null ? options.margin : 10;
      const background = options.background || '#ffffff';
      const lineColor = options.lineColor || '#000000';
      const binary = res.binary;
      const svgWidth = (binary.length * width) + (margin * 2);
      const svgHeight = height + (margin * 2) + (options.displayValue !== false ? 25 : 0);

      let rects = '';
      for (let i = 0; i < binary.length; i++) {
        if (binary[i] === '1') {
          const x = margin + (i * width);
          rects += `<rect x="${x}" y="${margin}" width="${width}" height="${height}" fill="${lineColor}" />`;
        }
      }

      let textTag = '';
      if (options.displayValue !== false) {
        const textY = margin + height + 18;
        const textX = svgWidth / 2;
        textTag = `<text x="${textX}" y="${textY}" font-family="monospace" font-size="16" text-anchor="middle" fill="${lineColor}">${res.text}</text>`;
      }

      return `<svg xmlns="http://www.w3.org/2000/svg" width="${svgWidth}" height="${svgHeight}" viewBox="0 0 ${svgWidth} ${svgHeight}"><rect width="${svgWidth}" height="${svgHeight}" fill="${background}" /><g>${rects}</g>${textTag}</svg>`;
    },

    generateBarcodeCanvas(text, options = {}, targetCanvas = null) {
      const format = this.normalizeBarcodeFormat(options.format || 'CODE128');

      if (format === 'mailmark2d') {
        return this.generate2DCodeCanvas(text, 'mailmark', options, targetCanvas);
      }

      let canvas = targetCanvas;
      if (!canvas && typeof document !== 'undefined' && document.createElement) {
        canvas = document.createElement('canvas');
      }
      if (!canvas) return null;

      const targetSize = options.targetSize || options.sizePx || options.maxDim || options.targetWidth || options.targetHeight;

      if (format === 'pdf417' || format === 'compactpdf417') {
        const bwip = this.getBwipLib();
        if (bwip) {
          try {
            const padding = options.margin != null ? options.margin : 10;
            const bwipOpts = {
              padding,
              backgroundcolor: (options.background || 'ffffff').replace(/^#/, ''),
              barcolor: (options.lineColor || '000000').replace(/^#/, '')
            };
            if (options.columns) bwipOpts.columns = parseInt(options.columns, 10);
            if (options.rows) bwipOpts.rows = parseInt(options.rows, 10);
            if (options.eclevel !== undefined && options.eclevel !== null && options.eclevel !== '') bwipOpts.eclevel = parseInt(options.eclevel, 10);
            if (options.compact) bwipOpts.compact = true;

            if (targetSize && targetSize !== 'auto') {
              const rawList = bwip.raw(format, String(text || ' '), bwipOpts);
              if (rawList && rawList[0]) {
                const raw = rawList[0];
                const width = raw.pixx;
                const height = raw.pixy;
                const M_w = width + padding * 2;
                const M_h = height + padding * 2;
                const T = Math.min(4000, Math.max(32, parseInt(targetSize, 10) || 4000));

                let canvasWidth, canvasHeight;
                if (M_w >= M_h) {
                  canvasWidth = T;
                  canvasHeight = Math.max(1, Math.round(T * (M_h / M_w)));
                } else {
                  canvasHeight = T;
                  canvasWidth = Math.max(1, Math.round(T * (M_w / M_h)));
                }
                canvasWidth = Math.min(4000, canvasWidth);
                canvasHeight = Math.min(4000, canvasHeight);

                canvas.width = canvasWidth;
                canvas.height = canvasHeight;
                const ctx = canvas.getContext('2d');
                if (ctx) {
                  ctx.imageSmoothingEnabled = false;
                  ctx.fillStyle = options.background || '#ffffff';
                  ctx.fillRect(0, 0, canvasWidth, canvasHeight);
                  ctx.fillStyle = options.lineColor || '#000000';

                  const modW = canvasWidth / M_w;
                  const modH = canvasHeight / M_h;
                  for (let y = 0; y < height; y++) {
                    for (let x = 0; x < width; x++) {
                      if (raw.pixs[y * width + x] === 1) {
                        const sx = Math.round((x + padding) * modW);
                        const sy = Math.round((y + padding) * modH);
                        const ex = Math.round((x + padding + 1) * modW);
                        const ey = Math.round((y + padding + 1) * modH);
                        ctx.fillRect(sx, sy, Math.max(1, ex - sx), Math.max(1, ey - sy));
                      }
                    }
                  }
                  return canvas;
                }
              }
            }

            bwipOpts.scale = options.width || 2;
            bwipOpts.height = options.height ? Math.round(options.height / 8) : 10;
            bwip.toCanvas(canvas, {
              bcid: format,
              text: String(text || ' '),
              ...bwipOpts
            });
            return canvas;
          } catch (e) {
            return null;
          }
        }
      }

      if (format === 'postnet' || format === 'planet') {
        const res = this.generateBarcode(text, options);
        if (!res || res.error) return null;

        const baseBarWidth = Math.max(1, options.width != null ? Number(options.width) : 2);
        const baseBarSpacing = Math.max(1, Math.round(baseBarWidth * 1.5));
        const baseHeight = Math.max(10, options.height != null ? Number(options.height) : 60);
        const baseShortHeight = Math.max(4, Math.round(baseHeight * 0.4));
        const baseMargin = options.margin != null ? Number(options.margin) : 10;
        const displayValue = options.displayValue !== false;
        const textPosition = options.textPosition || 'bottom';
        const textAlign = options.textAlign || 'center';
        const baseFontSize = Math.max(8, options.fontSize != null ? Number(options.fontSize) : 16);
        const lineColor = options.lineColor || options.color || '#000000';
        const background = options.background || options.bg || '#ffffff';

        const textHeight = displayValue ? baseFontSize + 8 : 0;
        const totalBars = res.bars.length;
        const barAreaBaseWidth = (totalBars - 1) * (baseBarWidth + baseBarSpacing) + baseBarWidth;
        const W_base = barAreaBaseWidth + (baseMargin * 2);
        const H_base = baseHeight + (baseMargin * 2) + textHeight;

        let S = 1;
        if (targetSize && targetSize !== 'auto') {
          const T = Math.min(4000, Math.max(50, parseInt(targetSize, 10) || 4000));
          S = Math.min(T / W_base, T / H_base);
        }

        const canvasWidth = Math.min(4000, Math.max(10, Math.round(W_base * S)));
        const canvasHeight = Math.min(4000, Math.max(10, Math.round(H_base * S)));

        canvas.width = canvasWidth;
        canvas.height = canvasHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) return null;

        ctx.imageSmoothingEnabled = false;
        ctx.fillStyle = background;
        ctx.fillRect(0, 0, canvasWidth, canvasHeight);

        const marginX = Math.round(baseMargin * S);
        const marginY = Math.round(baseMargin * S);
        const barHeight = Math.round(baseHeight * S);
        const shortBarHeight = Math.round(baseShortHeight * S);
        const fontSize = Math.round(baseFontSize * S);

        const barTop = (displayValue && textPosition === 'top') ? marginY + fontSize + Math.round(4 * S) : marginY;
        const baseline = barTop + barHeight;
        const totalDrawWidth = canvasWidth - (marginX * 2);
        const pitch = totalDrawWidth / totalBars;
        const barW = Math.max(1, Math.round(pitch * 0.4));

        ctx.fillStyle = lineColor;
        for (let i = 0; i < totalBars; i++) {
          const isTall = res.bars[i] === 1;
          const bh = isTall ? barHeight : shortBarHeight;
          const bx = marginX + Math.round(i * pitch);
          const by = baseline - bh;
          ctx.fillRect(bx, by, barW, bh);
        }

        if (displayValue) {
          ctx.fillStyle = lineColor;
          ctx.font = `bold ${fontSize}px monospace, sans-serif`;
          ctx.textAlign = textAlign;
          let textX = canvasWidth / 2;
          if (textAlign === 'left') textX = marginX;
          else if (textAlign === 'right') textX = canvasWidth - marginX;

          const textY = (textPosition === 'top') ? marginY + fontSize : baseline + fontSize + Math.round(2 * S);
          ctx.fillText(res.text, textX, textY);
        }

        return canvas;
      }

      if (format === 'onecode' || format === 'rm4scc' || format === 'kix' || format === 'mailmark4s') {
        const res = this.generateBarcode(text, options);
        if (!res || res.error) return null;
        if (res.is2dBarcode) {
          return this.generate2DCodeCanvas(text, 'mailmark', options, targetCanvas);
        }

        const baseBarWidth = Math.max(1, options.width != null ? Number(options.width) : 2);
        const baseBarSpacing = Math.max(1, Math.round(baseBarWidth * 1.3));
        const baseHeight = Math.max(12, options.height != null ? Number(options.height) : 60);
        const baseMargin = options.margin != null ? Number(options.margin) : 10;
        const displayValue = options.displayValue !== false;
        const textPosition = options.textPosition || 'bottom';
        const textAlign = options.textAlign || 'center';
        const baseFontSize = Math.max(8, options.fontSize != null ? Number(options.fontSize) : 16);
        const lineColor = options.lineColor || options.color || '#000000';
        const background = options.background || options.bg || '#ffffff';

        const textHeight = displayValue ? baseFontSize + 8 : 0;
        const states = res.states || (res.bars ? res.bars.map(b => b.state) : []);
        const totalBars = states.length;
        const barAreaBaseWidth = (totalBars - 1) * (baseBarWidth + baseBarSpacing) + baseBarWidth;
        const W_base = barAreaBaseWidth + (baseMargin * 2);
        const H_base = baseHeight + (baseMargin * 2) + textHeight;

        let S = 1;
        if (targetSize && targetSize !== 'auto') {
          const T = Math.min(4000, Math.max(50, parseInt(targetSize, 10) || 4000));
          S = Math.min(T / W_base, T / H_base);
        }

        const canvasWidth = Math.min(4000, Math.max(10, Math.round(W_base * S)));
        const canvasHeight = Math.min(4000, Math.max(10, Math.round(H_base * S)));

        canvas.width = canvasWidth;
        canvas.height = canvasHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) return null;

        ctx.imageSmoothingEnabled = false;
        ctx.fillStyle = background;
        ctx.fillRect(0, 0, canvasWidth, canvasHeight);

        const marginX = Math.round(baseMargin * S);
        const marginY = Math.round(baseMargin * S);
        const barHeight = Math.round(baseHeight * S);
        const fontSize = Math.round(baseFontSize * S);

        const hAsc = Math.round(barHeight * 0.36);
        const hTrack = Math.round(barHeight * 0.28);
        const hDesc = barHeight - hAsc - hTrack;

        const barTop = (displayValue && textPosition === 'top') ? marginY + fontSize + Math.round(4 * S) : marginY;
        const totalDrawWidth = canvasWidth - (marginX * 2);
        const pitch = totalDrawWidth / totalBars;
        const barW = Math.max(1, Math.round(pitch * 0.45));

        ctx.fillStyle = lineColor;
        for (let i = 0; i < totalBars; i++) {
          const s = states[i];
          const hasAsc = (s === 'A' || s === 'F');
          const hasDesc = (s === 'D' || s === 'F');
          const yRel = hasAsc ? 0 : hAsc;
          const bH = (hasAsc && hasDesc) ? barHeight : (hasAsc ? (hAsc + hTrack) : (hasDesc ? (hTrack + hDesc) : hTrack));
          const bx = marginX + Math.round(i * pitch);
          const by = barTop + yRel;
          ctx.fillRect(bx, by, barW, bH);
        }

        if (displayValue) {
          ctx.fillStyle = lineColor;
          ctx.font = `bold ${fontSize}px monospace, sans-serif`;
          ctx.textAlign = textAlign;
          let textX = canvasWidth / 2;
          if (textAlign === 'left') textX = marginX;
          else if (textAlign === 'right') textX = canvasWidth - marginX;

          const textY = (textPosition === 'top') ? marginY + fontSize : barTop + barHeight + fontSize + Math.round(2 * S);
          ctx.fillText(res.text, textX, textY);
        }

        return canvas;
      }

      if (targetSize && targetSize !== 'auto') {
        const res = this.generateBarcode(text, options);
        if (res && res.binary) {
          const binary = res.binary;
          const baseWidth = options.width || 2;
          const baseHeight = options.height || 80;
          const baseMargin = options.margin != null ? options.margin : 10;
          const baseFontSize = options.fontSize || 16;
          const displayValue = options.displayValue !== false;
          const textPosition = options.textPosition || 'bottom';
          const textAlign = options.textAlign || 'center';
          const lineColor = options.lineColor || options.color || '#000000';
          const background = options.background || options.bg || '#ffffff';

          const textHeight = displayValue ? baseFontSize + 8 : 0;
          const W_base = (binary.length * baseWidth) + (baseMargin * 2);
          const H_base = baseHeight + (baseMargin * 2) + textHeight;

          const T = Math.min(4000, Math.max(50, parseInt(targetSize, 10) || 4000));
          const S = Math.min(T / W_base, T / H_base);

          const canvasWidth = Math.min(4000, Math.max(10, Math.round(W_base * S)));
          const canvasHeight = Math.min(4000, Math.max(10, Math.round(H_base * S)));

          canvas.width = canvasWidth;
          canvas.height = canvasHeight;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.imageSmoothingEnabled = false;
            ctx.fillStyle = background;
            ctx.fillRect(0, 0, canvasWidth, canvasHeight);

            const marginX = Math.round(baseMargin * S);
            const marginY = Math.round(baseMargin * S);
            const barHeight = Math.round(baseHeight * S);
            const fontSize = Math.round(baseFontSize * S);
            const barAreaWidth = canvasWidth - (marginX * 2);
            const barY = (displayValue && textPosition === 'top') ? marginY + fontSize + Math.round(4 * S) : marginY;

            ctx.fillStyle = lineColor;
            for (let i = 0; i < binary.length; i++) {
              if (binary[i] === '1') {
                const x1 = marginX + Math.round(i * (barAreaWidth / binary.length));
                const x2 = marginX + Math.round((i + 1) * (barAreaWidth / binary.length));
                ctx.fillRect(x1, barY, Math.max(1, x2 - x1), barHeight);
              }
            }

            if (displayValue) {
              ctx.fillStyle = lineColor;
              ctx.font = `bold ${fontSize}px monospace, sans-serif`;
              ctx.textAlign = textAlign;
              let textX = canvasWidth / 2;
              if (textAlign === 'left') textX = marginX;
              else if (textAlign === 'right') textX = canvasWidth - marginX;

              const textY = (textPosition === 'top') ? marginY + fontSize : barY + barHeight + fontSize + Math.round(2 * S);
              ctx.fillText(res.text || String(text), textX, textY);
            }
            return canvas;
          }
        }
      }

      const lib = this.getBarcodeLib();
      if (!lib) return null;

      try {
        const opts = Object.assign({}, options, { format });
        lib(canvas, text, opts);
        return canvas;
      } catch (e) {
        return null;
      }
    },

    generateBarcodeDataUrl(text, options = {}) {
      const canvas = this.generateBarcodeCanvas(text, options);
      if (!canvas || !canvas.toDataURL) return '';
      return canvas.toDataURL('image/png');
    },

    symbologyRestrictions: {
      qr: {
        id: 'qr',
        name: 'QR Code (Quick Response Matrix)',
        type: '2D matrix',
        allowedChars: 'all characters (UTF-8, Latin-1, binary bytes, numeric 0-9, alphanumeric A-Z 0-9 space $%*+-./:, kanji)',
        lengthLimit: 'up to 7,089 numeric, 4,296 alphanumeric, or 2,953 binary bytes (versions 1 to 40)',
        notes: 'supports 4 error correction levels (low ~7%, medium ~15%, quartile ~25%, high ~30%) and 8 mask patterns.',
        example: 'https://syzarn.github.io'
      },
      microqr: {
        id: 'microqr',
        name: 'Micro QR Code (ISO/IEC 18004)',
        type: '2D matrix (single corner finder)',
        allowedChars: 'numeric digits (0-9), alphanumeric (A-Z, 0-9, space, $%*+-./:), 8-bit binary / UTF-8, and kanji',
        lengthLimit: 'up to 35 numeric, 21 alphanumeric, 15 binary bytes, or 9 kanji',
        notes: 'compact single-finder QR code designed for small electronic components, direct part marking (DPM), and tight printed spaces. M1 (detection only), M2/M3 (L/M), M4 (L/M/Q).',
        example: '12345678'
      },
      rmqr: {
        id: 'rmqr',
        name: 'rMQR Code (Rectangular Micro QR / ISO/IEC 23943:2022)',
        type: '2D rectangular matrix',
        allowedChars: 'numeric digits (0-9), alphanumeric, 8-bit binary / UTF-8, and kanji',
        lengthLimit: 'up to 361 numeric, 219 alphanumeric, 150 binary bytes, or 92 kanji',
        notes: 'rectangular 2D matrix symbology designed for narrow elongated strips (test tubes, PCB margins, blister packs). features finder and sub-finder patterns with M (~15%) and H (~30%) error correction.',
        example: 'RMQR-2026'
      },
      datamatrix: {
        id: 'datamatrix',
        name: 'Data Matrix (ISO/IEC 16022)',
        type: '2D matrix',
        allowedChars: 'full ASCII (0-127), extended ASCII (128-255), UTF-8, and raw binary bytes',
        lengthLimit: 'up to 3,116 numeric, 2,335 alphanumeric, or 1,555 binary bytes (10x10 to 144x144)',
        notes: 'supports square and rectangular shapes. supports GS1/FNC1 parsing with --parsefnc.',
        example: 'DATA-MATRIX-SAMPLE-2026'
      },
      aztec: {
        id: 'aztec',
        name: 'Aztec Code (ISO/IEC 24778)',
        type: '2D matrix',
        allowedChars: 'full 8-bit ASCII / binary data (all 256 byte values) and UTF-8',
        lengthLimit: 'compact: 1-4 layers (up to 89 numeric / 53 bytes); full-range: 1-32 layers (up to 3,832 numeric / 1,914 bytes)',
        notes: 'central square bullseye finder. adjustable Reed-Solomon ECC. does not require a quiet zone.',
        example: 'AZTEC-CODE-PAYLOAD'
      },
      maxicode: {
        id: 'maxicode',
        name: 'MaxiCode (UPS / ISO/IEC 16023)',
        type: '2D matrix',
        allowedChars: 'Mode 4 (standard) & Mode 5 (secure): full ASCII text/data. Mode 2 (US SCM) & Mode 3 (Intl SCM): structured carrier message (postal code, 3-digit country, 3-digit class of service)',
        lengthLimit: 'Mode 4: max 93 alphanumeric chars. Mode 5: max 77 alphanumeric chars (enhanced ECC)',
        notes: 'fixed-size honeycomb matrix of 884 hexagons in 33 rows with central concentric bullseye finder.',
        example: 'STANDARD-MAXICODE-PAYLOAD'
      },
      dotcode: {
        id: 'dotcode',
        name: 'DotCode (AIM ISS / ISO/IEC 21471)',
        type: '2D matrix (discontinuous dots)',
        allowedChars: 'full ASCII (0-127), extended ASCII (128-255), UTF-8, and raw binary bytes. GS1 application identifiers supported via FNC1',
        lengthLimit: 'up to ~1,500+ characters (flexible width and height aspect ratio; sum of width and height must be odd)',
        notes: 'checkerboard dot matrix optimized for ultra-high-speed industrial inkjet & laser on-the-fly printing (tobacco track & trace, pharmaceuticals, liquor packaging). uses Reed-Solomon ECC.',
        example: 'DOTCODE-SAMPLE-2026'
      },
      hanxin: {
        id: 'hanxin',
        name: 'Han Xin Code (汉信码 / Chinese Sensible Code / ISO/IEC 20830)',
        type: '2D matrix (4 corner finders)',
        allowedChars: 'chinese characters (GB18030 / GB2312), full ASCII (0-127), latin, numeric digits, and raw 8-bit binary bytes',
        lengthLimit: 'up to 7,827 digits, 4,350 alphanumeric, 2,174 chinese chars, or 3,261 bytes)',
        notes: 'specifically optimized for 2-byte and 4-byte chinese ideographs with 4 distinct corner finder patterns. features Reed-Solomon ECC and 4 mask evaluation patterns.',
        example: '述而不作、信而好古'
      },

      CODE128: {
        id: 'CODE128',
        name: 'Code 128 (auto-switching A/B/C)',
        type: '1D linear',
        allowedChars: 'full 128 standard ASCII character set (ASCII 0-127: letters, numbers, symbols, control chars)',
        lengthLimit: 'variable',
        notes: 'automatically switches between subsets A, B, and C for optimal density. includes modulo-103 checksum.',
        example: 'CODE128-Payload-2026'
      },
      CODE128A: {
        id: 'CODE128A',
        name: 'Code 128 Subset A',
        type: '1D linear',
        allowedChars: 'uppercase letters (A-Z), digits (0-9), punctuation (ASCII 32-95), and control characters (0-31, NUL to US). no lowercase letters',
        lengthLimit: 'variable',
        notes: 'used when control codes (e.g. CR, LF, TAB) or uppercase alphanumeric characters are needed.',
        example: 'UPPERCASE-ONLY-128A'
      },
      CODE128B: {
        id: 'CODE128B',
        name: 'Code 128 Subset B',
        type: '1D linear',
        allowedChars: 'standard printable ASCII characters (ASCII 32-127): uppercase (A-Z), lowercase (a-z), digits (0-9), and punctuation',
        lengthLimit: 'variable',
        notes: 'standard format for general-purpose mixed-case alphanumeric text and barcodes.',
        example: 'MixedCaseText-128B'
      },
      CODE128C: {
        id: 'CODE128C',
        name: 'Code 128 Subset C',
        type: '1D linear',
        allowedChars: 'numeric digits only (0-9).',
        lengthLimit: 'variable even number of digits [2n] (encoded in pairs 00-99)',
        notes: 'encodes 2 numeric digits per symbol character for ultra-high density.',
        example: '123456789012'
      },
      EAN13: {
        id: 'EAN13',
        name: 'EAN-13 (International Article Number)',
        type: '1D linear',
        allowedChars: 'numeric digits only (0-9). must be exactly 12 or 13 digits',
        lengthLimit: 'exactly 12 digits (auto-appends 13th checksum) or 13 digits (with valid mod-10 checksum)',
        notes: 'worldwide retail standard barcode.',
        example: '978020137962'
      },
      EAN8: {
        id: 'EAN8',
        name: 'EAN-8 (Compact European Article Number)',
        type: '1D linear',
        allowedChars: 'numeric digits only (0-9). must be exactly 7 or 8 digits',
        lengthLimit: 'exactly 7 digits (auto-appends 8th checksum) or 8 digits (with valid mod-10 checksum)',
        notes: 'compact retail barcode for small product packages.',
        example: '12345670'
      },
      UPC: {
        id: 'UPC',
        name: 'UPC-A (Universal Product Code)',
        type: '1D linear',
        allowedChars: 'numeric digits only (0-9). must be exactly 11 or 12 digits',
        lengthLimit: 'exactly 11 digits (auto-appends 12th checksum) or 12 digits (with valid mod-10 checksum)',
        notes: 'standard retail product barcode widely used in north america.',
        example: '123456789012'
      },
      UPCE: {
        id: 'UPCE',
        name: 'UPC-E (Zero-Suppressed UPC)',
        type: '1D linear',
        allowedChars: 'numeric digits only (0-9). 6, 7, or 8 digits (must start with 0 or 1) or compressible 11/12-digit UPC-A',
        lengthLimit: '6, 7, or 8 digits',
        notes: 'zero-compressed version of UPC-A for small packages in US retail.',
        example: '01234565'
      },
      CODE39: {
        id: 'CODE39',
        name: 'Code 39 (Alpha39 / USD-2)',
        type: '1D linear',
        allowedChars: 'uppercase letters (A-Z), numeric digits (0-9), space, and symbols: - . $ / + %',
        lengthLimit: 'variable (recommended <30 chars for scan reliability)',
        notes: 'lowercase letters are automatically capitalized. start/stop asterisk (*) delimiters are handled automatically.',
        example: 'CODE-39-TEST'
      },
      CODE93: {
        id: 'CODE93',
        name: 'Code 93 (High-Density Alpha)',
        type: '1D linear',
        allowedChars: 'uppercase letters (A-Z), numeric digits (0-9), space, and symbols: - . $ / + % (Full ASCII via escapes)',
        lengthLimit: 'variable',
        notes: 'higher density than Code 39 with dual-check characters (C & K) for enhanced data security.',
        example: 'CODE93-DATA'
      },
      ITF14: {
        id: 'ITF14',
        name: 'ITF-14 (Packaging / Master Carton)',
        type: '1D linear',
        allowedChars: 'numeric digits only (0-9). must be exactly 13 or 14 digits',
        lengthLimit: 'exactly 13 digits (auto-appends 14th checksum) or 14 digits',
        notes: 'used on outer shipping cartons and corrugated cardboard boxes for Master/Carton packaging.',
        example: '12345678901231'
      },
      ITF: {
        id: 'ITF',
        name: 'Interleaved 2 of 5 (ITF / I25)',
        type: '1D linear',
        allowedChars: 'numeric digits only (0-9).',
        lengthLimit: 'variable even number of digits [2n]',
        notes: 'encodes pairs of digits simultaneously (bars encode one, spaces encode the other). odd count requires a leading zero.',
        example: '12345678'
      },
      pharmacode: {
        id: 'pharmacode',
        name: 'Pharmacode (Pharmaceutical Binary Code)',
        type: '1D linear',
        allowedChars: 'numeric integer digits (0-9)',
        lengthLimit: 'single integer value from 3 to 131070',
        notes: 'single-track binary barcode used in pharmaceutical packaging inspection.',
        example: '12345'
      },
      codabar: {
        id: 'codabar',
        name: 'Codabar (NW-7 / Ames Code)',
        type: '1D linear',
        allowedChars: 'numeric digits (0-9), symbols (- $ : / . +), with start and stop characters (A, B, C, D, T, N, *, or E)',
        lengthLimit: 'variable',
        notes: 'commonly used in blood banks, libraries, photo labs, and airbills. must start and end with valid delimiters.',
        example: 'A123456789B'
      },
      MSI: {
        id: 'MSI',
        name: 'MSI Plessey',
        type: '1D linear',
        allowedChars: 'numeric digits only (0-9)',
        lengthLimit: 'variable',
        notes: 'continuous symbology primarily used for supermarket warehouse shelves and retail inventory.',
        example: '1234567'
      },
      MSI10: {
        id: 'MSI10',
        name: 'MSI Plessey (Mod-10 Check Digit)',
        type: '1D linear',
        allowedChars: 'numeric digits only (0-9)',
        lengthLimit: 'variable',
        notes: 'MSI Plessey barcode with automatically computed mod-10 check digit.',
        example: '1234567'
      },
      MSI11: {
        id: 'MSI11',
        name: 'MSI Plessey (Mod-11 Check Digit)',
        type: '1D linear',
        allowedChars: 'numeric digits only (0-9)',
        lengthLimit: 'variable',
        notes: 'MSI Plessey barcode with automatically computed mod-11 check digit.',
        example: '1234567'
      },
      pdf417: {
        id: 'pdf417',
        name: 'PDF417 (Portable Data File 417)',
        type: 'stacked 2D barcode',
        allowedChars: 'full ASCII (0-127), text, numbers, and raw binary bytes (0-255)',
        lengthLimit: 'up to ~1,850 text characters, 2,710 numeric digits, or 1,108 binary bytes (1-30 columns, 3-90 rows)',
        notes: 'stacked linear 2D barcode widely used on ID cards, driver licenses, boarding passes, and shipping labels.',
        example: 'PDF417-PAYLOAD-2026'
      },
      compactpdf417: {
        id: 'compactpdf417',
        name: 'Compact PDF417 (Truncated PDF417)',
        type: 'stacked 2D barcode',
        allowedChars: 'full ASCII, text, numbers, and raw binary bytes (same as PDF417)',
        lengthLimit: 'up to ~1,850 text characters or 1,108 binary bytes (1-30 columns, 3-90 rows)',
        notes: 'truncated right-side stop pattern to conserve horizontal space in clean scanning environments.',
        example: 'COMPACT-PDF417-DATA'
      },
      postnet: {
        id: 'postnet',
        name: 'POSTNET (USPS Postal Numeric Encoding Technique)',
        type: '1D postal (height-modulated)',
        allowedChars: 'numeric digits only (0-9). hyphens and spaces permitted and stripped automatically',
        lengthLimit: '5 digits (ZIP Code), 9 digits (ZIP+4), or 11 digits (Delivery Point)',
        notes: 'USPS height-modulated barcode used for automated mail sorting. each digit is encoded with two tall bars and three short bars, framed by start/stop bars. includes auto-computed mod-10 check digit.',
        example: '90210'
      },
      planet: {
        id: 'planet',
        name: 'PLANET (USPS Postal Alpha Numeric Encoding Technique)',
        type: '1D postal (height-modulated)',
        allowedChars: 'numeric digits only (0-9). hyphens and spaces permitted and stripped automatically',
        lengthLimit: '11 or 13 numeric digits',
        notes: 'USPS height-modulated tracking barcode used for CONFIRM service. inverse of POSTNET: each digit is encoded with three tall bars and two short bars, framed by start/stop bars. includes auto-computed mod-10 check digit.',
        example: '12345678901'
      },
      onecode: {
        id: 'onecode',
        name: 'USPS Intelligent Mail (OneCode / IMb / USPS4CB)',
        type: '4-state postal barcode',
        allowedChars: 'numeric digits (0-9) only. spaces, dots, and hyphens stripped automatically',
        lengthLimit: '20, 25, 29, or 31 numeric digits (encodes 65 4-state bars)',
        notes: 'USPS 4-state barcode combining tracking code (Barcode ID, Service Type ID, Mailer ID, Serial Number) with delivery routing ZIP code (none, 5-digit, 9-digit ZIP+4, or 11-digit Delivery Point).',
        example: '0123456709498765432101234567891'
      },
      rm4scc: {
        id: 'rm4scc',
        name: 'RM4SCC (Royal Mail 4-State Customer Code)',
        type: '4-state postal barcode',
        allowedChars: 'uppercase letters and digits (A-Z, 0-9). spaces, hyphens, and parentheses stripped automatically',
        lengthLimit: 'variable (typically UK Postcode + Delivery Point Suffix, e.g. 6 to 9 characters)',
        notes: 'Royal Mail 4-state postal barcode used for automated Cleanmail sortation. Includes framing start/stop bars and dual-sum modulo-6 check character.',
        example: 'LE28HS9Z'
      },
      kix: {
        id: 'kix',
        name: 'KIX Code (Royal Dutch TPG Post / PostNL Klantindex)',
        type: '4-state postal barcode',
        allowedChars: 'uppercase letters and digits (A-Z, 0-9). spaces and hyphens stripped automatically',
        lengthLimit: 'variable (typically 8 to 11 characters: Dutch 4-digit postcode + 2 letters + house number)',
        notes: 'Dutch postal 4-state barcode variant of RM4SCC used by PostNL. Encodes alphanumeric payload without start/stop bars or check digit.',
        example: '1231FZ13XHS'
      },
      mailmark4s: {
        id: 'mailmark4s',
        name: 'Royal Mail Mailmark 4-State (Barcode C & L)',
        type: '4-state postal barcode',
        allowedChars: 'alphanumeric format + version + class + SCID + Item ID + UK Postcode/DPS (or 66/78 DAFT string)',
        lengthLimit: 'Barcode C (22 chars / 66 bars), Barcode L (26 chars / 78 bars), or raw 66/78 DAFT string',
        notes: 'Royal Mail 4-state barcode with GF(32) Reed-Solomon error correction. Barcode C encodes 2-digit SCID; Barcode L encodes 6-digit SCID. Pre-encoded 66 or 78 char DAFT strings are also supported.',
        example: '11100010112345678AB19XY1A '
      },
      mailmark2d: {
        id: 'mailmark2d',
        name: 'Royal Mail Mailmark 2D (CMDM)',
        type: '2D Matrix (Data Matrix ECC 200)',
        allowedChars: 'ASCII string formatted per Royal Mail CMDM specification starting with "JGB "',
        lengthLimit: 'Type 7 (24x24, 45-51 chars), Type 9 (32x32, 90 chars), Type 29 (16x48, 70 chars)',
        notes: 'Royal Mail 2D Complex Mail Data Mark encoded as Data Matrix ECC 200. Requires "JGB " header prefix followed by Information Type, Version, Class, SCID, Item ID, and Postcode.',
        example: 'JGB 012100123412345678AB19XY1A 0             '
      }
    },

    getSymbologyRestriction(formatOrType) {
      if (!formatOrType) return this.symbologyRestrictions.CODE128;
      const key = String(formatOrType).toLowerCase();
      if (key === 'qr' || key === 'qrcode' || key === 'qrcodegen') return this.symbologyRestrictions.qr;
      if (key === 'microqr' || key === 'microqrcode' || key === 'mqr' || key === 'uqr') return this.symbologyRestrictions.microqr;
      if (key === 'rmqr' || key === 'rectmicroqr' || key === 'rectmicroqrcode' || key === 'rectangularmicroqrcode' || key === 'rmqrcode') return this.symbologyRestrictions.rmqr;
      if (key === 'datamatrix' || key === 'dm') return this.symbologyRestrictions.datamatrix;
      if (key === 'aztec' || key === 'azteccode') return this.symbologyRestrictions.aztec;
      if (key === 'maxicode' || key === 'maxi') return this.symbologyRestrictions.maxicode;
      if (key === 'dotcode' || key === 'dot' || key === 'dot-code' || key === 'dots') return this.symbologyRestrictions.dotcode;
      if (key === 'hanxin' || key === 'hanxincode' || key === 'han-xin' || key === 'hx') return this.symbologyRestrictions.hanxin;
      if (key === 'pdf417') return this.symbologyRestrictions.pdf417;
      if (key === 'compactpdf417' || key === 'micropdf417') return this.symbologyRestrictions.compactpdf417;
      if (key === 'postnet' || key === 'uspspostnet' || key === 'usps-postnet') return this.symbologyRestrictions.postnet;
      if (key === 'planet' || key === 'uspsplanet' || key === 'usps-planet') return this.symbologyRestrictions.planet;
      if (key === 'onecode' || key === 'intelligentmail' || key === 'imb' || key === 'usps4cb' || key === 'usps-imb' || key === 'uspsonecode') return this.symbologyRestrictions.onecode;
      if (key === 'rm4scc' || key === 'royalmail' || key === 'royal-mail' || key === 'royalmail4state') return this.symbologyRestrictions.rm4scc;
      if (key === 'kix' || key === 'kixcode' || key === 'postnl' || key === 'dutchpost') return this.symbologyRestrictions.kix;
      if (key === 'mailmark4s' || key === 'mailmark-4state' || key === 'mailmark4state' || key === 'mailmark-c' || key === 'mailmark-l' || key === 'royalmailmark4s') return this.symbologyRestrictions.mailmark4s;
      if (key === 'mailmark2d' || key === 'royalmailmark2d' || key === 'cmdm') return this.symbologyRestrictions.mailmark2d;
      if (key === 'mailmark' || key === 'royalmailmark') return this.symbologyRestrictions.mailmark4s;

      const norm = this.normalizeBarcodeFormat(formatOrType);
      return this.symbologyRestrictions[norm] || this.symbologyRestrictions[formatOrType] || {
        id: formatOrType,
        name: formatOrType,
        type: 'Barcode',
        allowedChars: 'standard barcode payload',
        lengthLimit: 'variable',
        notes: 'ensure input matches symbology specification.',
        example: 'SAMPLE-128'
      };
    },

    // ==========================================
    // DECAYFMT ENGINE (.idcy / .tdcy / decayer)
    // ==========================================
    decayfmt: {
      MAGIC: [0x44, 0x43, 0x59, 0x46], // "DCYF"
      VERSION: 0x01,
      FILE_TYPE_IMAGE: 0x01,
      FILE_TYPE_TEXT: 0x02,
      HEADER_SIZE: 16,
      DECAY_SCALE: 10.0,
      RGBA_BYTES_PER_PIXEL: 4,
      ALPHA_INDEX: 3,
      PRINTABLE_ASCII_LOW: 0x20, // ' '
      PRINTABLE_ASCII_HIGH: 0x7E, // '~'

      calculateProbability(x) {
        const val = Math.max(0, parseFloat(x) || 0);
        return 1.0 - Math.exp(-val / this.DECAY_SCALE);
      },

      parseFilename(filename) {
        if (!filename) return null;
        const name = String(filename).trim();
        const extMatch = name.match(/\.([it]dcy)(\d+(\.\d+)?)$/i);
        if (extMatch) {
          const prefix = extMatch[1].toLowerCase();
          const x = parseFloat(extMatch[2]);
          return {
            valid: true,
            type: prefix === 'idcy' ? 'image' : 'text',
            prefix,
            x: isNaN(x) ? 3 : x
          };
        }
        return null;
      },

      buildHeader(fileType, width = 0, height = 0) {
        const buffer = new ArrayBuffer(this.HEADER_SIZE);
        const view = new DataView(buffer);
        const bytes = new Uint8Array(buffer);

        // Magic "DCYF"
        bytes[0] = this.MAGIC[0];
        bytes[1] = this.MAGIC[1];
        bytes[2] = this.MAGIC[2];
        bytes[3] = this.MAGIC[3];
        // Version 0x01
        bytes[4] = this.VERSION;
        // File Type
        const typeByte = (fileType === 'image' || fileType === 1) ? this.FILE_TYPE_IMAGE : this.FILE_TYPE_TEXT;
        bytes[5] = typeByte;
        // Width (LE u32)
        view.setUint32(6, (typeByte === this.FILE_TYPE_IMAGE ? (width >>> 0) : 0), true);
        // Height (LE u32)
        view.setUint32(10, (typeByte === this.FILE_TYPE_IMAGE ? (height >>> 0) : 0), true);
        // Reserved (2 bytes zero)
        bytes[14] = 0;
        bytes[15] = 0;

        return bytes;
      },

      parseHeader(bytes) {
        if (!bytes || bytes.length < this.HEADER_SIZE) {
          return { error: `file too small to contain decayfmt header (needed at least 16 bytes, got ${bytes ? bytes.length : 0})` };
        }
        const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
        if (u8[0] !== this.MAGIC[0] || u8[1] !== this.MAGIC[1] || u8[2] !== this.MAGIC[2] || u8[3] !== this.MAGIC[3]) {
          return { error: 'invalid magic bytes (not a valid DCYF file)' };
        }
        if (u8[4] !== this.VERSION) {
          return { error: `unsupported decayfmt version 0x${u8[4].toString(16)} (expected 0x01)` };
        }
        const typeByte = u8[5];
        let fileType = null;
        if (typeByte === this.FILE_TYPE_IMAGE) fileType = 'image';
        else if (typeByte === this.FILE_TYPE_TEXT) fileType = 'text';
        else return { error: `unsupported file type byte 0x${typeByte.toString(16)}` };

        const view = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
        const width = view.getUint32(6, true);
        const height = view.getUint32(10, true);

        return {
          valid: true,
          fileType,
          width,
          height,
          payloadOffset: this.HEADER_SIZE,
          payload: u8.subarray(this.HEADER_SIZE)
        };
      },

      corruptPayload(payload, fileType, x, iterations = 1) {
        const u8 = payload instanceof Uint8Array ? payload : new Uint8Array(payload);
        const prob = this.calculateProbability(x);
        const iters = Math.max(1, parseInt(iterations, 10) || 1);
        let mutatedCount = 0;

        for (let iter = 0; iter < iters; iter++) {
          if (fileType === 'image') {
            const totalPixels = Math.floor(u8.length / this.RGBA_BYTES_PER_PIXEL);
            for (let i = 0; i < totalPixels; i++) {
              const offset = i * this.RGBA_BYTES_PER_PIXEL;
              for (let ch = 0; ch < 3; ch++) { // R, G, B channels
                if (Math.random() < prob) {
                  u8[offset + ch] = Math.floor(Math.random() * 256);
                  mutatedCount++;
                }
              }
              // Alpha at offset + 3 is left untouched!
            }
          } else if (fileType === 'text') {
            for (let i = 0; i < u8.length; i++) {
              if (Math.random() < prob) {
                // Replace with uniform printable ASCII byte: 0x20 (32) to 0x7E (126)
                u8[i] = this.PRINTABLE_ASCII_LOW + Math.floor(Math.random() * (this.PRINTABLE_ASCII_HIGH - this.PRINTABLE_ASCII_LOW + 1));
                mutatedCount++;
              }
            }
          } else {
            // Generic binary
            for (let i = 0; i < u8.length; i++) {
              if (Math.random() < prob) {
                u8[i] = Math.floor(Math.random() * 256);
                mutatedCount++;
              }
            }
          }
        }

        return { payload: u8, mutatedCount, iterations: iters, probability: prob };
      },

      encodeImage(width, height, rgbaBytes) {
        const header = this.buildHeader('image', width, height);
        const full = new Uint8Array(header.length + rgbaBytes.length);
        full.set(header, 0);
        full.set(rgbaBytes, header.length);
        return full;
      },

      encodeText(text) {
        const encoder = new TextEncoder();
        const textBytes = encoder.encode(String(text));
        const header = this.buildHeader('text');
        const full = new Uint8Array(header.length + textBytes.length);
        full.set(header, 0);
        full.set(textBytes, header.length);
        return full;
      },

      decodeLossyText(bytes) {
        const decoder = new TextDecoder('utf-8', { fatal: false });
        return decoder.decode(bytes);
      },

      corruptTextString(text, x, iterations = 1) {
        const encoder = new TextEncoder();
        const bytes = encoder.encode(String(text));
        const copy = new Uint8Array(bytes);
        this.corruptPayload(copy, 'text', x, iterations);
        return this.decodeLossyText(copy);
      }
    },

    unicodemap: {
      coreProps: (typeof window !== 'undefined' && window.__UNICODE_CORE_PROPS__) || null,
      corePropsLoaded: !!(typeof window !== 'undefined' && window.__UNICODE_CORE_PROPS__),
      corePropsLoading: null,
      unikemetCache: (typeof window !== 'undefined' && window.__UNICODE_KEMET__) || null,
      rsIndexCache: (typeof window !== 'undefined' && window.__UNICODE_RSINDEX__) || null,
      cjkPedagogyCache: (typeof window !== 'undefined' && window.__CJK_PEDAGOGY__) || null,
      cjkStrokesCache: (typeof window !== 'undefined' && window.__CJK_STROKES__) || null,
      unihanBmpCache: (typeof window !== 'undefined' && window.__UNIHAN_BMP__) || null,
      unihanExtCache: (typeof window !== 'undefined' && window.__UNIHAN_EXT__) || null,
      emojiCache: (typeof window !== 'undefined' && window.__UNICODE_EMOJI__) || null,
      securityCache: (typeof window !== 'undefined' && window.__UNICODE_SECURITY__) || null,
      namesListCache: (typeof window !== 'undefined' && window.__UNICODE_NAMESLIST__) || null,
      planes: [
        { id: 0, name: "Plane 0: Basic Multilingual Plane (BMP)", range: [0x0000, 0xFFFF] },
        { id: 1, name: "Plane 1: Supplementary Multilingual Plane (SMP)", range: [0x10000, 0x1FFFF] },
        { id: 2, name: "Plane 2: Supplementary Ideographic Plane (SIP)", range: [0x20000, 0x2FFFF] },
        { id: 3, name: "Plane 3: Tertiary Ideographic Plane (TIP)", range: [0x30000, 0x3FFFF] },
        { id: 14, name: "Plane 14: Supplementary Special-purpose Plane (SSP)", range: [0xE0000, 0xE0FFF] },
        { id: 15, name: "Plane 15: Supplementary Private Use Area-A (SPUA-A)", range: [0xF0000, 0xFFFFF] },
        { id: 16, name: "Plane 16: Supplementary Private Use Area-B (SPUA-B)", range: [0x100000, 0x10FFFF] }
      ],

      blocks: [
        { name: "Basic Latin", start: 0x0000, end: 0x007F, plane: 0, age: "1.1" },
        { name: "Latin-1 Supplement", start: 0x0080, end: 0x00FF, plane: 0, age: "1.1" },
        { name: "Latin Extended-A", start: 0x0100, end: 0x017F, plane: 0, age: "1.1" },
        { name: "Latin Extended-B", start: 0x0180, end: 0x024F, plane: 0, age: "1.1" },
        { name: "IPA Extensions", start: 0x0250, end: 0x02AF, plane: 0, age: "1.1" },
        { name: "Spacing Modifier Letters", start: 0x02B0, end: 0x02FF, plane: 0, age: "1.1" },
        { name: "Combining Diacritical Marks", start: 0x0300, end: 0x036F, plane: 0, age: "1.1" },
        { name: "Greek and Coptic", start: 0x0370, end: 0x03FF, plane: 0, age: "1.1" },
        { name: "Cyrillic", start: 0x0400, end: 0x04FF, plane: 0, age: "1.1" },
        { name: "Cyrillic Supplement", start: 0x0500, end: 0x052F, plane: 0, age: "3.2" },
        { name: "Armenian", start: 0x0530, end: 0x058F, plane: 0, age: "1.1" },
        { name: "Hebrew", start: 0x0590, end: 0x05FF, plane: 0, age: "1.1" },
        { name: "Arabic", start: 0x0600, end: 0x06FF, plane: 0, age: "1.1" },
        { name: "Syriac", start: 0x0700, end: 0x074F, plane: 0, age: "3.0" },
        { name: "Arabic Supplement", start: 0x0750, end: 0x077F, plane: 0, age: "4.1" },
        { name: "Thaana", start: 0x0780, end: 0x07BF, plane: 0, age: "3.0" },
        { name: "NKo", start: 0x07C0, end: 0x07FF, plane: 0, age: "5.0" },
        { name: "Samaritan", start: 0x0800, end: 0x083F, plane: 0, age: "5.2" },
        { name: "Mandaic", start: 0x0840, end: 0x085F, plane: 0, age: "6.0" },
        { name: "Syriac Supplement", start: 0x0860, end: 0x086F, plane: 0, age: "10.0" },
        { name: "Arabic Extended-B", start: 0x0870, end: 0x089F, plane: 0, age: "14.0" },
        { name: "Arabic Extended-A", start: 0x08A0, end: 0x08FF, plane: 0, age: "6.1" },
        { name: "Devanagari", start: 0x0900, end: 0x097F, plane: 0, age: "1.1" },
        { name: "Bengali", start: 0x0980, end: 0x09FF, plane: 0, age: "1.1" },
        { name: "Gurmukhi", start: 0x0A00, end: 0x0A7F, plane: 0, age: "1.1" },
        { name: "Gujarati", start: 0x0A80, end: 0x0AFF, plane: 0, age: "1.1" },
        { name: "Oriya", start: 0x0B00, end: 0x0B7F, plane: 0, age: "1.1" },
        { name: "Tamil", start: 0x0B80, end: 0x0BFF, plane: 0, age: "1.1" },
        { name: "Telugu", start: 0x0C00, end: 0x0C7F, plane: 0, age: "1.1" },
        { name: "Kannada", start: 0x0C80, end: 0x0CFF, plane: 0, age: "1.1" },
        { name: "Malayalam", start: 0x0D00, end: 0x0D7F, plane: 0, age: "1.1" },
        { name: "Sinhala", start: 0x0D80, end: 0x0DFF, plane: 0, age: "3.0" },
        { name: "Thai", start: 0x0E00, end: 0x0E7F, plane: 0, age: "1.1" },
        { name: "Lao", start: 0x0E80, end: 0x0EFF, plane: 0, age: "1.1" },
        { name: "Tibetan", start: 0x0F00, end: 0x0FFF, plane: 0, age: "2.0" },
        { name: "Myanmar", start: 0x1000, end: 0x109F, plane: 0, age: "3.0" },
        { name: "Georgian", start: 0x10A0, end: 0x10FF, plane: 0, age: "1.1" },
        { name: "Hangul Jamo", start: 0x1100, end: 0x11FF, plane: 0, age: "1.1" },
        { name: "Ethiopic", start: 0x1200, end: 0x137F, plane: 0, age: "3.0" },
        { name: "Ethiopic Supplement", start: 0x1380, end: 0x139F, plane: 0, age: "4.1" },
        { name: "Cherokee", start: 0x13A0, end: 0x13FF, plane: 0, age: "3.0" },
        { name: "Unified Canadian Aboriginal Syllabics", start: 0x1400, end: 0x167F, plane: 0, age: "3.0" },
        { name: "Ogham", start: 0x1680, end: 0x169F, plane: 0, age: "3.0" },
        { name: "Runic", start: 0x16A0, end: 0x16FF, plane: 0, age: "3.0" },
        { name: "Tagalog", start: 0x1700, end: 0x171F, plane: 0, age: "3.2" },
        { name: "Hanunoo", start: 0x1720, end: 0x173F, plane: 0, age: "3.2" },
        { name: "Buhid", start: 0x1740, end: 0x175F, plane: 0, age: "3.2" },
        { name: "Tagbanwa", start: 0x1760, end: 0x177F, plane: 0, age: "3.2" },
        { name: "Khmer", start: 0x1780, end: 0x17FF, plane: 0, age: "3.0" },
        { name: "Mongolian", start: 0x1800, end: 0x18AF, plane: 0, age: "3.0" },
        { name: "Unified Canadian Aboriginal Syllabics Extended", start: 0x18B0, end: 0x18FF, plane: 0, age: "5.2" },
        { name: "Limbu", start: 0x1900, end: 0x194F, plane: 0, age: "4.0" },
        { name: "Tai Le", start: 0x1950, end: 0x197F, plane: 0, age: "4.0" },
        { name: "New Tai Lue", start: 0x1980, end: 0x19DF, plane: 0, age: "4.1" },
        { name: "Khmer Symbols", start: 0x19E0, end: 0x19FF, plane: 0, age: "4.0" },
        { name: "Buginese", start: 0x1A00, end: 0x1A1F, plane: 0, age: "4.1" },
        { name: "Tai Tham", start: 0x1A20, end: 0x1AAF, plane: 0, age: "5.2" },
        { name: "Combining Diacritical Marks Extended", start: 0x1AB0, end: 0x1AFF, plane: 0, age: "7.0" },
        { name: "Balinese", start: 0x1B00, end: 0x1B7F, plane: 0, age: "5.0" },
        { name: "Sundanese", start: 0x1B80, end: 0x1BBF, plane: 0, age: "5.1" },
        { name: "Batak", start: 0x1BC0, end: 0x1BFF, plane: 0, age: "6.0" },
        { name: "Lepcha", start: 0x1C00, end: 0x1C4F, plane: 0, age: "5.1" },
        { name: "Ol Chiki", start: 0x1C50, end: 0x1C7F, plane: 0, age: "5.1" },
        { name: "Cyrillic Extended-C", start: 0x1C80, end: 0x1C8F, plane: 0, age: "9.0" },
        { name: "Georgian Extended", start: 0x1C90, end: 0x1CBF, plane: 0, age: "11.0" },
        { name: "Sundanese Supplement", start: 0x1CC0, end: 0x1CCF, plane: 0, age: "6.1" },
        { name: "Vedic Extensions", start: 0x1CD0, end: 0x1CFF, plane: 0, age: "5.2" },
        { name: "Phonetic Extensions", start: 0x1D00, end: 0x1D7F, plane: 0, age: "4.0" },
        { name: "Phonetic Extensions Supplement", start: 0x1D80, end: 0x1DBF, plane: 0, age: "4.1" },
        { name: "Combining Diacritical Marks Supplement", start: 0x1DC0, end: 0x1DFF, plane: 0, age: "4.1" },
        { name: "Latin Extended Additional", start: 0x1E00, end: 0x1EFF, plane: 0, age: "1.1" },
        { name: "Greek Extended", start: 0x1F00, end: 0x1FFF, plane: 0, age: "1.1" },
        { name: "General Punctuation", start: 0x2000, end: 0x206F, plane: 0, age: "1.1" },
        { name: "Superscripts and Subscripts", start: 0x2070, end: 0x209F, plane: 0, age: "1.1" },
        { name: "Currency Symbols", start: 0x20A0, end: 0x20CF, plane: 0, age: "1.1" },
        { name: "Combining Diacritical Marks for Symbols", start: 0x20D0, end: 0x20FF, plane: 0, age: "1.1" },
        { name: "Letterlike Symbols", start: 0x2100, end: 0x214F, plane: 0, age: "1.1" },
        { name: "Number Forms", start: 0x2150, end: 0x218F, plane: 0, age: "1.1" },
        { name: "Arrows", start: 0x2190, end: 0x21FF, plane: 0, age: "1.1" },
        { name: "Mathematical Operators", start: 0x2200, end: 0x22FF, plane: 0, age: "1.1" },
        { name: "Miscellaneous Technical", start: 0x2300, end: 0x23FF, plane: 0, age: "1.1" },
        { name: "Control Pictures", start: 0x2400, end: 0x243F, plane: 0, age: "1.1" },
        { name: "Optical Character Recognition", start: 0x2440, end: 0x245F, plane: 0, age: "1.1" },
        { name: "Enclosed Alphanumerics", start: 0x2460, end: 0x24FF, plane: 0, age: "1.1" },
        { name: "Box Drawing", start: 0x2500, end: 0x257F, plane: 0, age: "1.1" },
        { name: "Block Elements", start: 0x2580, end: 0x259F, plane: 0, age: "1.1" },
        { name: "Geometric Shapes", start: 0x25A0, end: 0x25FF, plane: 0, age: "1.1" },
        { name: "Miscellaneous Symbols", start: 0x2600, end: 0x26FF, plane: 0, age: "1.1" },
        { name: "Dingbats", start: 0x2700, end: 0x27BF, plane: 0, age: "1.1" },
        { name: "Miscellaneous Mathematical Symbols-A", start: 0x27C0, end: 0x27EF, plane: 0, age: "3.2" },
        { name: "Supplemental Arrows-A", start: 0x27F0, end: 0x27FF, plane: 0, age: "3.2" },
        { name: "Braille Patterns", start: 0x2800, end: 0x28FF, plane: 0, age: "3.0" },
        { name: "Supplemental Arrows-B", start: 0x2900, end: 0x297F, plane: 0, age: "3.2" },
        { name: "Miscellaneous Mathematical Symbols-B", start: 0x2980, end: 0x29FF, plane: 0, age: "3.2" },
        { name: "Supplemental Mathematical Operators", start: 0x2A00, end: 0x2AFF, plane: 0, age: "3.2" },
        { name: "Miscellaneous Symbols and Arrows", start: 0x2B00, end: 0x2BFF, plane: 0, age: "4.0" },
        { name: "Glagolitic", start: 0x2C00, end: 0x2C5F, plane: 0, age: "4.1" },
        { name: "Latin Extended-C", start: 0x2C60, end: 0x2C7F, plane: 0, age: "5.0" },
        { name: "Coptic", start: 0x2C80, end: 0x2CFF, plane: 0, age: "4.1" },
        { name: "Georgian Supplement", start: 0x2D00, end: 0x2D2F, plane: 0, age: "4.1" },
        { name: "Tifinagh", start: 0x2D30, end: 0x2D7F, plane: 0, age: "4.1" },
        { name: "Ethiopic Extended", start: 0x2D80, end: 0x2DDF, plane: 0, age: "4.1" },
        { name: "Cyrillic Extended-A", start: 0x2DE0, end: 0x2DFF, plane: 0, age: "5.1" },
        { name: "Supplemental Punctuation", start: 0x2E00, end: 0x2E7F, plane: 0, age: "4.1" },
        { name: "CJK Radicals Supplement", start: 0x2E80, end: 0x2EFF, plane: 0, age: "3.0" },
        { name: "Kangxi Radicals", start: 0x2F00, end: 0x2FDF, plane: 0, age: "3.0" },
        { name: "Ideographic Description Characters", start: 0x2FF0, end: 0x2FFF, plane: 0, age: "3.0" },
        { name: "CJK Symbols and Punctuation", start: 0x3000, end: 0x303F, plane: 0, age: "1.1" },
        { name: "Hiragana", start: 0x3040, end: 0x309F, plane: 0, age: "1.1" },
        { name: "Katakana", start: 0x30A0, end: 0x30FF, plane: 0, age: "1.1" },
        { name: "Bopomofo", start: 0x3100, end: 0x312F, plane: 0, age: "1.1" },
        { name: "Hangul Compatibility Jamo", start: 0x3130, end: 0x318F, plane: 0, age: "1.1" },
        { name: "Kanbun", start: 0x3190, end: 0x319F, plane: 0, age: "1.1" },
        { name: "Bopomofo Extended", start: 0x31A0, end: 0x31BF, plane: 0, age: "3.0" },
        { name: "CJK Strokes", start: 0x31C0, end: 0x31EF, plane: 0, age: "4.1" },
        { name: "Katakana Phonetic Extensions", start: 0x31F0, end: 0x31FF, plane: 0, age: "3.2" },
        { name: "Enclosed CJK Letters and Months", start: 0x3200, end: 0x32FF, plane: 0, age: "1.1" },
        { name: "CJK Compatibility", start: 0x3300, end: 0x33FF, plane: 0, age: "1.1" },
        { name: "CJK Unified Ideographs Extension A", start: 0x3400, end: 0x4DBF, plane: 0, age: "3.0" },
        { name: "Yijing Hexagram Symbols", start: 0x4DC0, end: 0x4DFF, plane: 0, age: "4.0" },
        { name: "CJK Unified Ideographs", start: 0x4E00, end: 0x9FFF, plane: 0, age: "1.1" },
        { name: "Yi Syllables", start: 0xA000, end: 0xA48F, plane: 0, age: "3.0" },
        { name: "Yi Radicals", start: 0xA490, end: 0xA4CF, plane: 0, age: "3.0" },
        { name: "Lisu", start: 0xA4D0, end: 0xA4FF, plane: 0, age: "5.2" },
        { name: "Vai", start: 0xA500, end: 0xA63F, plane: 0, age: "5.1" },
        { name: "Cyrillic Extended-B", start: 0xA640, end: 0xA69F, plane: 0, age: "5.1" },
        { name: "Bamum", start: 0xA6A0, end: 0xA6FF, plane: 0, age: "5.2" },
        { name: "Modifier Tone Letters", start: 0xA700, end: 0xA71F, plane: 0, age: "4.1" },
        { name: "Latin Extended-D", start: 0xA720, end: 0xA7FF, plane: 0, age: "5.0" },
        { name: "Syloti Nagri", start: 0xA800, end: 0xA82F, plane: 0, age: "4.1" },
        { name: "Common Indic Number Forms", start: 0xA830, end: 0xA83F, plane: 0, age: "5.2" },
        { name: "Phags-pa", start: 0xA840, end: 0xA87F, plane: 0, age: "5.0" },
        { name: "Saurashtra", start: 0xA880, end: 0xA8DF, plane: 0, age: "5.1" },
        { name: "Devanagari Extended", start: 0xA8E0, end: 0xA8FF, plane: 0, age: "5.2" },
        { name: "Kayah Li", start: 0xA900, end: 0xA92F, plane: 0, age: "5.1" },
        { name: "Rejang", start: 0xA930, end: 0xA95F, plane: 0, age: "5.1" },
        { name: "Hangul Jamo Extended-A", start: 0xA960, end: 0xA97F, plane: 0, age: "5.2" },
        { name: "Javanese", start: 0xA980, end: 0xA9DF, plane: 0, age: "5.2" },
        { name: "Myanmar Extended-B", start: 0xA9E0, end: 0xA9FF, plane: 0, age: "7.0" },
        { name: "Cham", start: 0xAA00, end: 0xAA5F, plane: 0, age: "5.1" },
        { name: "Myanmar Extended-A", start: 0xAA60, end: 0xAA7F, plane: 0, age: "5.2" },
        { name: "Tai Viet", start: 0xAA80, end: 0xAADF, plane: 0, age: "5.2" },
        { name: "Meetei Mayek Extensions", start: 0xAAE0, end: 0xAAFF, plane: 0, age: "6.1" },
        { name: "Ethiopic Extended-A", start: 0xAB00, end: 0xAB2F, plane: 0, age: "6.0" },
        { name: "Latin Extended-E", start: 0xAB30, end: 0xAB6F, plane: 0, age: "7.0" },
        { name: "Cherokee Supplement", start: 0xAB70, end: 0xABBF, plane: 0, age: "8.0" },
        { name: "Meetei Mayek", start: 0xABC0, end: 0xABFF, plane: 0, age: "5.2" },
        { name: "Hangul Syllables", start: 0xAC00, end: 0xD7AF, plane: 0, age: "2.0" },
        { name: "Hangul Jamo Extended-B", start: 0xD7B0, end: 0xD7FF, plane: 0, age: "5.2" },
        { name: "High Surrogates", start: 0xD800, end: 0xDB7F, plane: 0, age: "2.0" },
        { name: "High Private Use Surrogates", start: 0xDB80, end: 0xDBFF, plane: 0, age: "2.0" },
        { name: "Low Surrogates", start: 0xDC00, end: 0xDFFF, plane: 0, age: "2.0" },
        { name: "Private Use Area", start: 0xE000, end: 0xF8FF, plane: 0, age: "1.1" },
        { name: "CJK Compatibility Ideographs", start: 0xF900, end: 0xFAFF, plane: 0, age: "1.1" },
        { name: "Alphabetic Presentation Forms", start: 0xFB00, end: 0xFB4F, plane: 0, age: "1.1" },
        { name: "Arabic Presentation Forms-A", start: 0xFB50, end: 0xFDFF, plane: 0, age: "1.1" },
        { name: "Variation Selectors", start: 0xFE00, end: 0xFE0F, plane: 0, age: "3.2" },
        { name: "Vertical Forms", start: 0xFE10, end: 0xFE1F, plane: 0, age: "4.1" },
        { name: "Combining Half Marks", start: 0xFE20, end: 0xFE2F, plane: 0, age: "1.1" },
        { name: "CJK Compatibility Forms", start: 0xFE30, end: 0xFE4F, plane: 0, age: "1.1" },
        { name: "Small Form Variants", start: 0xFE50, end: 0xFE6F, plane: 0, age: "1.1" },
        { name: "Arabic Presentation Forms-B", start: 0xFE70, end: 0xFEFF, plane: 0, age: "1.1" },
        { name: "Halfwidth and Fullwidth Forms", start: 0xFF00, end: 0xFFEF, plane: 0, age: "1.1" },
        { name: "Specials", start: 0xFFF0, end: 0xFFFF, plane: 0, age: "1.1" },
        { name: "Linear B Syllabary", start: 0x10000, end: 0x1007F, plane: 1, age: "4.0" },
        { name: "Linear B Ideograms", start: 0x10080, end: 0x100FF, plane: 1, age: "4.0" },
        { name: "Aegean Numbers", start: 0x10100, end: 0x1013F, plane: 1, age: "4.0" },
        { name: "Ancient Greek Numbers", start: 0x10140, end: 0x1018F, plane: 1, age: "4.1" },
        { name: "Ancient Symbols", start: 0x10190, end: 0x101CF, plane: 1, age: "5.1" },
        { name: "Phaistos Disc", start: 0x101D0, end: 0x101FF, plane: 1, age: "5.1" },
        { name: "Lycian", start: 0x10280, end: 0x1029F, plane: 1, age: "5.1" },
        { name: "Carian", start: 0x102A0, end: 0x102DF, plane: 1, age: "5.1" },
        { name: "Coptic Epact Numbers", start: 0x102E0, end: 0x102FF, plane: 1, age: "7.0" },
        { name: "Old Italic", start: 0x10300, end: 0x1032F, plane: 1, age: "3.1" },
        { name: "Gothic", start: 0x10330, end: 0x1034F, plane: 1, age: "3.1" },
        { name: "Old Permic", start: 0x10350, end: 0x1037F, plane: 1, age: "7.0" },
        { name: "Ugaritic", start: 0x10380, end: 0x1039F, plane: 1, age: "4.0" },
        { name: "Old Persian", start: 0x103A0, end: 0x103DF, plane: 1, age: "4.1" },
        { name: "Deseret", start: 0x10400, end: 0x1044F, plane: 1, age: "3.1" },
        { name: "Shavian", start: 0x10450, end: 0x1047F, plane: 1, age: "4.0" },
        { name: "Osmanya", start: 0x10480, end: 0x104AF, plane: 1, age: "4.0" },
        { name: "Osage", start: 0x104B0, end: 0x104FF, plane: 1, age: "9.0" },
        { name: "Elbasan", start: 0x10500, end: 0x1052F, plane: 1, age: "7.0" },
        { name: "Caucasian Albanian", start: 0x10530, end: 0x1056F, plane: 1, age: "7.0" },
        { name: "Vithkuqi", start: 0x10570, end: 0x105BF, plane: 1, age: "14.0" },
        { name: "Todhri", start: 0x105C0, end: 0x105FF, plane: 1, age: "16.0" },
        { name: "Linear A", start: 0x10600, end: 0x1077F, plane: 1, age: "7.0" },
        { name: "Latin Extended-F", start: 0x10780, end: 0x107BF, plane: 1, age: "14.0" },
        { name: "Cypriot Syllabary", start: 0x10800, end: 0x1083F, plane: 1, age: "4.0" },
        { name: "Imperial Aramaic", start: 0x10840, end: 0x1085F, plane: 1, age: "5.2" },
        { name: "Palmyrene", start: 0x10860, end: 0x1087F, plane: 1, age: "7.0" },
        { name: "Nabataean", start: 0x10880, end: 0x108AF, plane: 1, age: "7.0" },
        { name: "Hatran", start: 0x108E0, end: 0x108FF, plane: 1, age: "8.0" },
        { name: "Phoenician", start: 0x10900, end: 0x1091F, plane: 1, age: "5.0" },
        { name: "Lydian", start: 0x10920, end: 0x1093F, plane: 1, age: "5.1" },
        { name: "Sidetic", start: 0x10940, end: 0x1095F, plane: 1, age: "17.0" },
        { name: "Meroitic Hieroglyphs", start: 0x10980, end: 0x1099F, plane: 1, age: "6.1" },
        { name: "Meroitic Cursive", start: 0x109A0, end: 0x109FF, plane: 1, age: "6.1" },
        { name: "Kharoshthi", start: 0x10A00, end: 0x10A5F, plane: 1, age: "4.1" },
        { name: "Old South Arabian", start: 0x10A60, end: 0x10A7F, plane: 1, age: "5.2" },
        { name: "Old North Arabian", start: 0x10A80, end: 0x10A9F, plane: 1, age: "7.0" },
        { name: "Manichaean", start: 0x10AC0, end: 0x10AFF, plane: 1, age: "7.0" },
        { name: "Avestan", start: 0x10B00, end: 0x10B3F, plane: 1, age: "5.2" },
        { name: "Inscriptional Parthian", start: 0x10B40, end: 0x10B5F, plane: 1, age: "5.2" },
        { name: "Inscriptional Pahlavi", start: 0x10B60, end: 0x10B7F, plane: 1, age: "5.2" },
        { name: "Psalter Pahlavi", start: 0x10B80, end: 0x10BAF, plane: 1, age: "7.0" },
        { name: "Old Turkic", start: 0x10C00, end: 0x10C4F, plane: 1, age: "5.2" },
        { name: "Old Hungarian", start: 0x10C80, end: 0x10CFF, plane: 1, age: "8.0" },
        { name: "Hanifi Rohingya", start: 0x10D00, end: 0x10D3F, plane: 1, age: "11.0" },
        { name: "Garay", start: 0x10D40, end: 0x10D8F, plane: 1, age: "16.0" },
        { name: "Rumi Numeral Symbols", start: 0x10E60, end: 0x10E7F, plane: 1, age: "5.2" },
        { name: "Yezidi", start: 0x10E80, end: 0x10EBF, plane: 1, age: "13.0" },
        { name: "Arabic Extended-C", start: 0x10EC0, end: 0x10EFF, plane: 1, age: "15.0" },
        { name: "Old Sogdian", start: 0x10F00, end: 0x10F2F, plane: 1, age: "11.0" },
        { name: "Sogdian", start: 0x10F30, end: 0x10F6F, plane: 1, age: "11.0" },
        { name: "Old Uyghur", start: 0x10F70, end: 0x10FAF, plane: 1, age: "14.0" },
        { name: "Chorasmian", start: 0x10FB0, end: 0x10FDF, plane: 1, age: "13.0" },
        { name: "Elymaic", start: 0x10FE0, end: 0x10FFF, plane: 1, age: "12.0" },
        { name: "Brahmi", start: 0x11000, end: 0x1107F, plane: 1, age: "6.0" },
        { name: "Kaithi", start: 0x11080, end: 0x110CF, plane: 1, age: "5.2" },
        { name: "Sora Sompeng", start: 0x110D0, end: 0x110FF, plane: 1, age: "6.1" },
        { name: "Chakma", start: 0x11100, end: 0x1114F, plane: 1, age: "6.1" },
        { name: "Mahajani", start: 0x11150, end: 0x1117F, plane: 1, age: "7.0" },
        { name: "Sharada", start: 0x11180, end: 0x111DF, plane: 1, age: "6.1" },
        { name: "Sinhala Archaic Numbers", start: 0x111E0, end: 0x111FF, plane: 1, age: "7.0" },
        { name: "Khojki", start: 0x11200, end: 0x1124F, plane: 1, age: "7.0" },
        { name: "Multani", start: 0x11280, end: 0x112AF, plane: 1, age: "8.0" },
        { name: "Khudawadi", start: 0x112B0, end: 0x112FF, plane: 1, age: "7.0" },
        { name: "Grantha", start: 0x11300, end: 0x1137F, plane: 1, age: "7.0" },
        { name: "Tulu-Tigalari", start: 0x11380, end: 0x113FF, plane: 1, age: "16.0" },
        { name: "Newa", start: 0x11400, end: 0x1147F, plane: 1, age: "9.0" },
        { name: "Tirhuta", start: 0x11480, end: 0x114DF, plane: 1, age: "7.0" },
        { name: "Siddham", start: 0x11580, end: 0x115FF, plane: 1, age: "7.0" },
        { name: "Modi", start: 0x11600, end: 0x1165F, plane: 1, age: "7.0" },
        { name: "Mongolian Supplement", start: 0x11660, end: 0x1167F, plane: 1, age: "9.0" },
        { name: "Takri", start: 0x11680, end: 0x116CF, plane: 1, age: "6.1" },
        { name: "Myanmar Extended-C", start: 0x116D0, end: 0x116FF, plane: 1, age: "16.0" },
        { name: "Ahom", start: 0x11700, end: 0x1174F, plane: 1, age: "8.0" },
        { name: "Dogra", start: 0x11800, end: 0x1184F, plane: 1, age: "11.0" },
        { name: "Warang Citi", start: 0x118A0, end: 0x118FF, plane: 1, age: "7.0" },
        { name: "Dives Akuru", start: 0x11900, end: 0x1195F, plane: 1, age: "13.0" },
        { name: "Nandinagari", start: 0x119A0, end: 0x119FF, plane: 1, age: "12.0" },
        { name: "Zanabazar Square", start: 0x11A00, end: 0x11A4F, plane: 1, age: "10.0" },
        { name: "Soyombo", start: 0x11A50, end: 0x11AAF, plane: 1, age: "10.0" },
        { name: "Unified Canadian Aboriginal Syllabics Extended-A", start: 0x11AB0, end: 0x11ABF, plane: 1, age: "14.0" },
        { name: "Pau Cin Hau", start: 0x11AC0, end: 0x11AFF, plane: 1, age: "7.0" },
        { name: "Devanagari Extended-A", start: 0x11B00, end: 0x11B5F, plane: 1, age: "15.0" },
        { name: "Sharada Supplement", start: 0x11B60, end: 0x11B7F, plane: 1, age: "17.0" },
        { name: "Sunuwar", start: 0x11BC0, end: 0x11BFF, plane: 1, age: "16.0" },
        { name: "Bhaiksuki", start: 0x11C00, end: 0x11C6F, plane: 1, age: "9.0" },
        { name: "Marchen", start: 0x11C70, end: 0x11CBF, plane: 1, age: "9.0" },
        { name: "Masaram Gondi", start: 0x11D00, end: 0x11D5F, plane: 1, age: "10.0" },
        { name: "Gunjala Gondi", start: 0x11D60, end: 0x11DAF, plane: 1, age: "11.0" },
        { name: "Tolong Siki", start: 0x11DB0, end: 0x11DEF, plane: 1, age: "17.0" },
        { name: "Bengali Supplement", start: 0x11DF0, end: 0x11DFF, plane: 1, age: "18.0" },
        { name: "Makasar", start: 0x11EE0, end: 0x11EFF, plane: 1, age: "11.0" },
        { name: "Kawi", start: 0x11F00, end: 0x11F5F, plane: 1, age: "15.0" },
        { name: "Lisu Supplement", start: 0x11FB0, end: 0x11FBF, plane: 1, age: "13.0" },
        { name: "Tamil Supplement", start: 0x11FC0, end: 0x11FFF, plane: 1, age: "12.0" },
        { name: "Cuneiform", start: 0x12000, end: 0x123FF, plane: 1, age: "5.0" },
        { name: "Cuneiform Numbers and Punctuation", start: 0x12400, end: 0x1247F, plane: 1, age: "5.0" },
        { name: "Early Dynastic Cuneiform", start: 0x12480, end: 0x1254F, plane: 1, age: "8.0" },
        { name: "Archaic Cuneiform Numerals", start: 0x12550, end: 0x1268F, plane: 1, age: "18.0" },
        { name: "Cypro-Minoan", start: 0x12F90, end: 0x12FFF, plane: 1, age: "14.0" },
        { name: "Egyptian Hieroglyphs", start: 0x13000, end: 0x1342F, plane: 1, age: "5.2" },
        { name: "Egyptian Hieroglyph Format Controls", start: 0x13430, end: 0x1345F, plane: 1, age: "12.0" },
        { name: "Egyptian Hieroglyphs Extended-A", start: 0x13460, end: 0x143FF, plane: 1, age: "16.0" },
        { name: "Anatolian Hieroglyphs", start: 0x14400, end: 0x1467F, plane: 1, age: "8.0" },
        { name: "Gurung Khema", start: 0x16100, end: 0x1613F, plane: 1, age: "16.0" },
        { name: "Bamum Supplement", start: 0x16800, end: 0x16A3F, plane: 1, age: "6.0" },
        { name: "Mro", start: 0x16A40, end: 0x16A6F, plane: 1, age: "7.0" },
        { name: "Tangsa", start: 0x16A70, end: 0x16ACF, plane: 1, age: "14.0" },
        { name: "Bassa Vah", start: 0x16AD0, end: 0x16AFF, plane: 1, age: "7.0" },
        { name: "Pahawh Hmong", start: 0x16B00, end: 0x16B8F, plane: 1, age: "7.0" },
        { name: "Kirat Rai", start: 0x16D40, end: 0x16D7F, plane: 1, age: "16.0" },
        { name: "Medefaidrin", start: 0x16E40, end: 0x16E9F, plane: 1, age: "11.0" },
        { name: "Beria Erfe", start: 0x16EA0, end: 0x16EDF, plane: 1, age: "17.0" },
        { name: "Miao", start: 0x16F00, end: 0x16F9F, plane: 1, age: "6.1" },
        { name: "Ideographic Symbols and Punctuation", start: 0x16FE0, end: 0x16FFF, plane: 1, age: "9.0" },
        { name: "Tangut", start: 0x17000, end: 0x187FF, plane: 1, age: "9.0" },
        { name: "Tangut Components", start: 0x18800, end: 0x18AFF, plane: 1, age: "9.0" },
        { name: "Khitan Small Script", start: 0x18B00, end: 0x18CFF, plane: 1, age: "13.0" },
        { name: "Tangut Supplement", start: 0x18D00, end: 0x18D7F, plane: 1, age: "13.0" },
        { name: "Tangut Components Supplement", start: 0x18D80, end: 0x18DFF, plane: 1, age: "17.0" },
        { name: "Jurchen", start: 0x18E00, end: 0x1919F, plane: 1, age: "18.0" },
        { name: "Jurchen Radicals", start: 0x191A0, end: 0x191DF, plane: 1, age: "18.0" },
        { name: "Kana Extended-B", start: 0x1AFF0, end: 0x1AFFF, plane: 1, age: "14.0" },
        { name: "Kana Supplement", start: 0x1B000, end: 0x1B0FF, plane: 1, age: "6.0" },
        { name: "Kana Extended-A", start: 0x1B100, end: 0x1B12F, plane: 1, age: "10.0" },
        { name: "Small Kana Extension", start: 0x1B130, end: 0x1B16F, plane: 1, age: "12.0" },
        { name: "Nushu", start: 0x1B170, end: 0x1B2FF, plane: 1, age: "10.0" },
        { name: "Duployan", start: 0x1BC00, end: 0x1BC9F, plane: 1, age: "7.0" },
        { name: "Shorthand Format Controls", start: 0x1BCA0, end: 0x1BCAF, plane: 1, age: "7.0" },
        { name: "Symbols for Legacy Computing Supplement", start: 0x1CC00, end: 0x1CEBF, plane: 1, age: "16.0" },
        { name: "Miscellaneous Symbols Supplement", start: 0x1CEC0, end: 0x1CEFF, plane: 1, age: "17.0" },
        { name: "Znamenny Musical Notation", start: 0x1CF00, end: 0x1CFCF, plane: 1, age: "14.0" },
        { name: "Byzantine Musical Symbols", start: 0x1D000, end: 0x1D0FF, plane: 1, age: "3.1" },
        { name: "Musical Symbols", start: 0x1D100, end: 0x1D1FF, plane: 1, age: "3.1" },
        { name: "Ancient Greek Musical Notation", start: 0x1D200, end: 0x1D24F, plane: 1, age: "4.1" },
        { name: "Musical Symbols Supplement", start: 0x1D250, end: 0x1D28F, plane: 1, age: "18.0" },
        { name: "Kaktovik Numerals", start: 0x1D2C0, end: 0x1D2DF, plane: 1, age: "15.0" },
        { name: "Mayan Numerals", start: 0x1D2E0, end: 0x1D2FF, plane: 1, age: "11.0" },
        { name: "Tai Xuan Jing Symbols", start: 0x1D300, end: 0x1D35F, plane: 1, age: "4.0" },
        { name: "Counting Rod Numerals", start: 0x1D360, end: 0x1D37F, plane: 1, age: "5.0" },
        { name: "Mathematical Alphanumeric Symbols", start: 0x1D400, end: 0x1D7FF, plane: 1, age: "3.1" },
        { name: "Sutton SignWriting", start: 0x1D800, end: 0x1DAAF, plane: 1, age: "8.0" },
        { name: "Miscellaneous Symbols and Arrows Extended", start: 0x1DB00, end: 0x1DBFF, plane: 1, age: "18.0" },
        { name: "Latin Extended-G", start: 0x1DF00, end: 0x1DFFF, plane: 1, age: "14.0" },
        { name: "Glagolitic Supplement", start: 0x1E000, end: 0x1E02F, plane: 1, age: "9.0" },
        { name: "Cyrillic Extended-D", start: 0x1E030, end: 0x1E08F, plane: 1, age: "15.0" },
        { name: "Nyiakeng Puachue Hmong", start: 0x1E100, end: 0x1E14F, plane: 1, age: "12.0" },
        { name: "Toto", start: 0x1E290, end: 0x1E2BF, plane: 1, age: "14.0" },
        { name: "Wancho", start: 0x1E2C0, end: 0x1E2FF, plane: 1, age: "12.0" },
        { name: "Nag Mundari", start: 0x1E4D0, end: 0x1E4FF, plane: 1, age: "15.0" },
        { name: "Ol Onal", start: 0x1E5D0, end: 0x1E5FF, plane: 1, age: "16.0" },
        { name: "Tai Yo", start: 0x1E6C0, end: 0x1E6FF, plane: 1, age: "17.0" },
        { name: "Ethiopic Extended-B", start: 0x1E7E0, end: 0x1E7FF, plane: 1, age: "14.0" },
        { name: "Mende Kikakui", start: 0x1E800, end: 0x1E8DF, plane: 1, age: "7.0" },
        { name: "Adlam", start: 0x1E900, end: 0x1E95F, plane: 1, age: "9.0" },
        { name: "Indic Siyaq Numbers", start: 0x1EC70, end: 0x1ECBF, plane: 1, age: "11.0" },
        { name: "Ottoman Siyaq Numbers", start: 0x1ED00, end: 0x1ED4F, plane: 1, age: "12.0" },
        { name: "Arabic Mathematical Alphabetic Symbols", start: 0x1EE00, end: 0x1EEFF, plane: 1, age: "6.1" },
        { name: "Mahjong Tiles", start: 0x1F000, end: 0x1F02F, plane: 1, age: "5.1" },
        { name: "Domino Tiles", start: 0x1F030, end: 0x1F09F, plane: 1, age: "5.1" },
        { name: "Playing Cards", start: 0x1F0A0, end: 0x1F0FF, plane: 1, age: "6.0" },
        { name: "Enclosed Alphanumeric Supplement", start: 0x1F100, end: 0x1F1FF, plane: 1, age: "5.2" },
        { name: "Enclosed Ideographic Supplement", start: 0x1F200, end: 0x1F2FF, plane: 1, age: "5.2" },
        { name: "Miscellaneous Symbols and Pictographs", start: 0x1F300, end: 0x1F5FF, plane: 1, age: "6.0" },
        { name: "Emoticons", start: 0x1F600, end: 0x1F64F, plane: 1, age: "6.0" },
        { name: "Ornamental Dingbats", start: 0x1F650, end: 0x1F67F, plane: 1, age: "7.0" },
        { name: "Transport and Map Symbols", start: 0x1F680, end: 0x1F6FF, plane: 1, age: "6.0" },
        { name: "Alchemical Symbols", start: 0x1F700, end: 0x1F77F, plane: 1, age: "6.0" },
        { name: "Geometric Shapes Extended", start: 0x1F780, end: 0x1F7FF, plane: 1, age: "7.0" },
        { name: "Supplemental Arrows-C", start: 0x1F800, end: 0x1F8FF, plane: 1, age: "7.0" },
        { name: "Supplemental Symbols and Pictographs", start: 0x1F900, end: 0x1F9FF, plane: 1, age: "8.0" },
        { name: "Chess Symbols", start: 0x1FA00, end: 0x1FA6F, plane: 1, age: "11.0" },
        { name: "Symbols and Pictographs Extended-A", start: 0x1FA70, end: 0x1FAFF, plane: 1, age: "12.0" },
        { name: "Symbols for Legacy Computing", start: 0x1FB00, end: 0x1FBFF, plane: 1, age: "13.0" },
        { name: "CJK Unified Ideographs Extension B", start: 0x20000, end: 0x2A6DF, plane: 2, age: "3.1" },
        { name: "CJK Unified Ideographs Extension C", start: 0x2A700, end: 0x2B73F, plane: 2, age: "5.2" },
        { name: "CJK Unified Ideographs Extension D", start: 0x2B740, end: 0x2B81F, plane: 2, age: "6.0" },
        { name: "CJK Unified Ideographs Extension E", start: 0x2B820, end: 0x2CEAF, plane: 2, age: "8.0" },
        { name: "CJK Unified Ideographs Extension F", start: 0x2CEB0, end: 0x2EBEF, plane: 2, age: "10.0" },
        { name: "CJK Unified Ideographs Extension I", start: 0x2EBF0, end: 0x2EE5F, plane: 2, age: "15.1" },
        { name: "CJK Compatibility Ideographs Supplement", start: 0x2F800, end: 0x2FA1F, plane: 2, age: "3.1" },
        { name: "CJK Unified Ideographs Extension G", start: 0x30000, end: 0x3134F, plane: 3, age: "13.0" },
        { name: "CJK Unified Ideographs Extension H", start: 0x31350, end: 0x323AF, plane: 3, age: "15.0" },
        { name: "CJK Unified Ideographs Extension J", start: 0x323B0, end: 0x3347F, plane: 3, age: "17.0" },
        { name: "Seal", start: 0x3D000, end: 0x3FC3F, plane: 3, age: "18.0" },
        { name: "Tags", start: 0xE0000, end: 0xE007F, plane: 14, age: "3.1" },
        { name: "Variation Selectors Supplement", start: 0xE0100, end: 0xE01EF, plane: 14, age: "4.0" },
        { name: "Supplementary Private Use Area-A", start: 0xF0000, end: 0xFFFFF, plane: 15, age: "2.0" },
        { name: "Supplementary Private Use Area-B", start: 0x100000, end: 0x10FFFF, plane: 16, age: "2.0" }
      ],

      egyptianGardinerCodes: "A001 A002 A003 A004 A005 A005A A006 A006A A006B A007 A008 A009 A010 A011 A012 A013 A014 A014A A015 A016 A017 A017A A018 A019 A020 A021 A022 A023 A024 A025 A026 A027 A028 A029 A030 A031 A032 A032A A033 A034 A035 A036 A037 A038 A039 A040 A040A A041 A042 A042A A043 A043A A044 A045 A045A A046 A047 A048 A049 A050 A051 A052 A053 A054 A055 A056 A057 A058 A059 A060 A061 A062 A063 A064 A065 A066 A067 A068 A069 A070 B001 B002 B003 B004 B005 B005A B006 B007 B008 B009 C001 C002 C002A C002B C002C C003 C004 C005 C006 C007 C008 C009 C010 C010A C011 C012 C013 C014 C015 C016 C017 C018 C019 C020 C021 C022 C023 C024 D001 D002 D003 D004 D005 D006 D007 D008 D008A D009 D010 D011 D012 D013 D014 D015 D016 D017 D018 D019 D020 D021 D022 D023 D024 D025 D026 D027 D027A D028 D029 D030 D031 D031A D032 D033 D034 D034A D035 D036 D037 D038 D039 D040 D041 D042 D043 D044 D045 D046 D046A D047 D048 D048A D049 D050 D050A D050B D050C D050D D050E D050F D050G D050H D050I D051 D052 D052A D053 D054 D054A D055 D056 D057 D058 D059 D060 D061 D062 D063 D064 D065 D066 D067 D067A D067B D067C D067D D067E D067F D067G D067H E001 E002 E003 E004 E005 E006 E007 E008 E008A E009 E009A E010 E011 E012 E013 E014 E015 E016 E016A E017 E017A E018 E019 E020 E020A E021 E022 E023 E024 E025 E026 E027 E028 E028A E029 E030 E031 E032 E033 E034 E034A E036 E037 E038 F001 F001A F002 F003 F004 F005 F006 F007 F008 F009 F010 F011 F012 F013 F013A F014 F015 F016 F017 F018 F019 F020 F021 F021A F022 F023 F024 F025 F026 F027 F028 F029 F030 F031 F031A F032 F033 F034 F035 F036 F037 F037A F038 F038A F039 F040 F041 F042 F043 F044 F045 F045A F046 F046A F047 F047A F048 F049 F050 F051 F051A F051B F051C F052 F053 G001 G002 G003 G004 G005 G006 G006A G007 G007A G007B G008 G009 G010 G011 G011A G012 G013 G014 G015 G016 G017 G018 G019 G020 G020A G021 G022 G023 G024 G025 G026 G026A G027 G028 G029 G030 G031 G032 G033 G034 G035 G036 G036A G037 G037A G038 G039 G040 G041 G042 G043 G043A G044 G045 G045A G046 G047 G048 G049 G050 G051 G052 G053 G054 H001 H002 H003 H004 H005 H006 H006A H007 H008 I001 I002 I003 I004 I005 I005A I006 I007 I008 I009 I009A I010 I010A I011 I011A I012 I013 I014 I015 K001 K002 K003 K004 K005 K006 K007 K008 L001 L002 L002A L003 L004 L005 L006 L006A L007 L008 M001 M001A M001B M002 M003 M003A M004 M005 M006 M007 M008 M009 M010 M010A M011 M012 M012A M012B M012C M012D M012E M012F M012G M012H M013 M014 M015 M015A M016 M016A M017 M017A M018 M019 M020 M021 M022 M022A M023 M024 M024A M025 M026 M027 M028 M028A M029 M030 M031 M031A M032 M033 M033A M033B M034 M035 M036 M037 M038 M039 M040 M040A M041 M042 M043 M044 N001 N002 N003 N004 N005 N006 N007 N008 N009 N010 N011 N012 N013 N014 N015 N016 N017 N018 N018A N018B N019 N020 N021 N022 N023 N024 N025 N025A N026 N027 N028 N029 N030 N031 N032 N033 N033A N034 N034A N035 N035A N036 N037 N037A N038 N039 N040 N041 N042 NL001 NL002 NL003 NL004 NL005 NL005A NL006 NL007 NL008 NL009 NL010 NL011 NL012 NL013 NL014 NL015 NL016 NL017 NL017A NL018 NL019 NL020 NU001 NU002 NU003 NU004 NU005 NU006 NU007 NU008 NU009 NU010 NU010A NU011 NU011A NU012 NU013 NU014 NU015 NU016 NU017 NU018 NU018A NU019 NU020 NU021 NU022 NU022A O001 O001A O002 O003 O004 O005 O005A O006 O006A O006B O006C O006D O006E O006F O007 O008 O009 O010 O010A O010B O010C O011 O012 O013 O014 O015 O016 O017 O018 O019 O019A O020 O020A O021 O022 O023 O024 O024A O025 O025A O026 O027 O028 O029 O029A O030 O030A O031 O032 O033 O033A O034 O035 O036 O036A O036B O036C O036D O037 O038 O039 O040 O041 O042 O043 O044 O045 O046 O047 O048 O049 O050 O050A O050B O051 P001 P001A P002 P003 P003A P004 P005 P006 P007 P008 P009 P010 P011 Q001 Q002 Q003 Q004 Q005 Q006 Q007 R001 R002 R002A R003 R003A R003B R004 R005 R006 R007 R008 R009 R010 R010A R011 R012 R013 R014 R015 R016 R016A R017 R018 R019 R020 R021 R022 R023 R024 R025 R026 R027 R028 R029 S001 S002 S002A S003 S004 S005 S006 S006A S007 S008 S009 S010 S011 S012 S013 S014 S014A S014B S015 S016 S017 S017A S018 S019 S020 S021 S022 S023 S024 S025 S026 S026A S026B S027 S028 S029 S030 S031 S032 S033 S034 S035 S035A S036 S037 S038 S039 S040 S041 S042 S043 S044 S045 S046 T001 T002 T003 T003A T004 T005 T006 T007 T007A T008 T008A T009 T009A T010 T011 T011A T012 T013 T014 T015 T016 T016A T017 T018 T019 T020 T021 T022 T023 T024 T025 T026 T027 T028 T029 T030 T031 T032 T032A T033 T033A T034 T035 T036 U001 U002 U003 U004 U005 U006 U006A U006B U007 U008 U009 U010 U011 U012 U013 U014 U015 U016 U017 U018 U019 U020 U021 U022 U023 U023A U024 U025 U026 U027 U028 U029 U029A U030 U031 U032 U032A U033 U034 U035 U036 U037 U038 U039 U040 U041 U042 V001 V001A V001B V001C V001D V001E V001F V001G V001H V001I V002 V002A V003 V004 V005 V006 V007 V007A V007B V008 V009 V010 V011 V011A V011B V011C V012 V012A V012B V013 V014 V015 V016 V017 V018 V019 V020 V020A V020B V020C V020D V020E V020F V020G V020H V020I V020J V020K V020L V021 V022 V023 V023A V024 V025 V026 V027 V028 V028A V029 V029A V030 V030A V031 V031A V032 V033 V033A V034 V035 V036 V037 V037A V038 V039 V040 V040A W001 W002 W003 W003A W004 W005 W006 W007 W008 W009 W009A W010 W010A W011 W012 W013 W014 W014A W015 W016 W017 W017A W018 W018A W019 W020 W021 W022 W023 W024 W024A W025 X001 X002 X003 X004 X004A X004B X005 X006 X006A X007 X008 X008A Y001 Y001A Y002 Y003 Y004 Y005 Y006 Y007 Y008 Z001 Z002 Z002A Z002B Z002C Z002D Z003 Z003A Z003B Z004 Z004A Z005 Z005A Z006 Z007 Z008 Z009 Z010 Z011 Z012 Z013 Z014 Z015 Z015A Z015B Z015C Z015D Z015E Z015F Z015G Z015H Z015I Z016 Z016A Z016B Z016C Z016D Z016E Z016F Z016G Z016H AA001 AA002 AA003 AA004 AA005 AA006 AA007 AA007A AA007B AA008 AA009 AA010 AA011 AA012 AA013 AA014 AA015 AA016 AA017 AA018 AA019 AA020 AA021 AA022 AA023 AA024 AA025 AA026 AA027 AA028 AA029 AA030 AA031 AA032 V011D".split(" "),

      namedEntities: {
        0x22: 'quot', 0x26: 'amp', 0x27: 'apos', 0x3C: 'lt', 0x3E: 'gt', 0xA0: 'nbsp',
        0xA1: 'iexcl', 0xA2: 'cent', 0xA3: 'pound', 0xA4: 'curren', 0xA5: 'yen', 0xA6: 'brvbar',
        0xA7: 'sect', 0xA8: 'uml', 0xA9: 'copy', 0xAA: 'ordf', 0xAB: 'laquo', 0xAC: 'not',
        0xAD: 'shy', 0xAE: 'reg', 0xAF: 'macr', 0xB0: 'deg', 0xB1: 'plusmn', 0xB2: 'sup2',
        0xB3: 'sup3', 0xB4: 'acute', 0xB5: 'micro', 0xB6: 'para', 0xB7: 'middot', 0xB8: 'cedil',
        0xB9: 'sup1', 0xBA: 'ordm', 0xBB: 'raquo', 0xBC: 'frac14', 0xBD: 'frac12', 0xBE: 'frac34',
        0xBF: 'iquest', 0xD7: 'times', 0xF7: 'divide', 0x192: 'fnof', 0x2C6: 'circ', 0x2DC: 'tilde',
        0x391: 'Alpha', 0x392: 'Beta', 0x393: 'Gamma', 0x394: 'Delta', 0x395: 'Epsilon', 0x396: 'Zeta',
        0x397: 'Eta', 0x398: 'Theta', 0x399: 'Iota', 0x39A: 'Kappa', 0x39B: 'Lambda', 0x39C: 'Mu',
        0x39D: 'Nu', 0x39E: 'Xi', 0x39F: 'Omicron', 0x3A0: 'Pi', 0x3A1: 'Rho', 0x3A3: 'Sigma',
        0x3A4: 'Tau', 0x3A5: 'Upsilon', 0x3A6: 'Phi', 0x3A7: 'Chi', 0x3A8: 'Psi', 0x3A9: 'Omega',
        0x3B1: 'alpha', 0x3B2: 'beta', 0x3B3: 'gamma', 0x3B4: 'delta', 0x3B5: 'epsilon', 0x3B6: 'zeta',
        0x3B7: 'eta', 0x3B8: 'theta', 0x3B9: 'iota', 0x3BA: 'kappa', 0x3BB: 'lambda', 0x3BC: 'mu',
        0x3BD: 'nu', 0x3BE: 'xi', 0x3BF: 'omicron', 0x3C0: 'pi', 0x3C1: 'rho', 0x3C2: 'sigmaf',
        0x3C3: 'sigma', 0x3C4: 'tau', 0x3C5: 'upsilon', 0x3C6: 'phi', 0x3C7: 'chi', 0x3C8: 'psi',
        0x3C9: 'omega', 0x2002: 'ensp', 0x2003: 'emsp', 0x2009: 'thinsp', 0x200C: 'zwnj', 0x200D: 'zwj',
        0x200E: 'lrm', 0x200F: 'rlm', 0x2013: 'ndash', 0x2014: 'mdash', 0x2018: 'lsquo', 0x2019: 'rsquo',
        0x201A: 'sbquo', 0x201C: 'ldquo', 0x201D: 'rdquo', 0x201E: 'bdquo', 0x2020: 'dagger', 0x2021: 'Dagger',
        0x2022: 'bull', 0x2026: 'hellip', 0x2030: 'permil', 0x2032: 'prime', 0x2033: 'Prime', 0x2039: 'lsaquo',
        0x203A: 'rsaquo', 0x2044: 'frasl', 0x20AC: 'euro', 0x2118: 'weierp', 0x211C: 'image', 0x211E: 'real',
        0x2122: 'trade', 0x2135: 'alefsym', 0x2190: 'larr', 0x2191: 'uarr', 0x2192: 'rarr', 0x2193: 'darr',
        0x2194: 'harr', 0x21B5: 'crarr', 0x21D0: 'lArr', 0x21D1: 'uArr', 0x21D2: 'rArr', 0x21D3: 'dArr',
        0x21D4: 'hArr', 0x2200: 'forall', 0x2202: 'part', 0x2203: 'exist', 0x2205: 'empty', 0x2207: 'nabla',
        0x2208: 'isin', 0x2209: 'notin', 0x220B: 'ni', 0x220F: 'prod', 0x2211: 'sum', 0x2212: 'minus',
        0x2217: 'lowast', 0x221A: 'radic', 0x221D: 'prop', 0x221E: 'infin', 0x2220: 'ang', 0x2227: 'and',
        0x2228: 'or', 0x2229: 'cap', 0x222A: 'cup', 0x222B: 'int', 0x2234: 'there4', 0x223C: 'sim',
        0x2245: 'cong', 0x2248: 'asymp', 0x2260: 'ne', 0x2261: 'equiv', 0x2264: 'le', 0x2265: 'ge',
        0x2282: 'sub', 0x2283: 'sup', 0x2284: 'nsub', 0x2286: 'sube', 0x2287: 'supe', 0x2295: 'oplus',
        0x2297: 'otimes', 0x22A5: 'perp', 0x22C5: 'sdot', 0x2308: 'lceil', 0x2309: 'rceil', 0x230A: 'lfloor',
        0x230B: 'rfloor', 0x2329: 'lang', 0x232A: 'rang', 0x25CA: 'loz', 0x2660: 'spades', 0x2663: 'clubs',
        0x2665: 'hearts', 0x2666: 'diams'
      },

      charNames: {
        0x00: "NULL", 0x01: "START OF HEADING", 0x02: "START OF TEXT", 0x03: "END OF TEXT",
        0x04: "END OF TRANSMISSION", 0x05: "ENQUIRY", 0x06: "ACKNOWLEDGE", 0x07: "ALERT (BELL)",
        0x08: "BACKSPACE", 0x09: "CHARACTER TABULATION (TAB)", 0x0A: "LINE FEED (LF)", 0x0B: "LINE TABULATION (VT)",
        0x0C: "FORM FEED (FF)", 0x0D: "CARRIAGE RETURN (CR)", 0x0E: "SHIFT OUT", 0x0F: "SHIFT IN",
        0x10: "DATA LINK ESCAPE", 0x11: "DEVICE CONTROL ONE", 0x12: "DEVICE CONTROL TWO", 0x13: "DEVICE CONTROL THREE",
        0x14: "DEVICE CONTROL FOUR", 0x15: "NEGATIVE ACKNOWLEDGE", 0x16: "SYNCHRONOUS IDLE", 0x17: "END OF TRANSMISSION BLOCK",
        0x18: "CANCEL", 0x19: "END OF MEDIUM", 0x1A: "SUBSTITUTE", 0x1B: "ESCAPE",
        0x1C: "INFORMATION SEPARATOR FOUR", 0x1D: "INFORMATION SEPARATOR THREE", 0x1E: "INFORMATION SEPARATOR TWO", 0x1F: "INFORMATION SEPARATOR ONE",
        0x20: "SPACE", 0x21: "EXCLAMATION MARK", 0x22: "QUOTATION MARK", 0x23: "NUMBER SIGN",
        0x24: "DOLLAR SIGN", 0x25: "PERCENT SIGN", 0x26: "AMPERSAND", 0x27: "APOSTROPHE",
        0x28: "LEFT PARENTHESIS", 0x29: "RIGHT PARENTHESIS", 0x2A: "ASTERISK", 0x2B: "PLUS SIGN",
        0x2C: "COMMA", 0x2D: "HYPHEN-MINUS", 0x2E: "FULL STOP", 0x2F: "SOLIDUS (SLASH)",
        0x3A: "COLON", 0x3B: "SEMICOLON", 0x3C: "LESS-THAN SIGN", 0x3D: "EQUALS SIGN",
        0x3E: "GREATER-THAN SIGN", 0x3F: "QUESTION MARK", 0x40: "COMMERCIAL AT",
        0x5B: "LEFT SQUARE BRACKET", 0x5C: "REVERSE SOLIDUS (BACKSLASH)", 0x5D: "RIGHT SQUARE BRACKET",
        0x5E: "CIRCUMFLEX ACCENT", 0x5F: "LOW LINE (UNDERSCORE)", 0x60: "GRAVE ACCENT",
        0x7B: "LEFT CURLY BRACKET", 0x7C: "VERTICAL LINE", 0x7D: "RIGHT CURLY BRACKET",
        0x7E: "TILDE", 0x7F: "DELETE",
        0xA0: "NO-BREAK SPACE", 0xA9: "COPYRIGHT SIGN", 0xAE: "REGISTERED SIGN", 0xB0: "DEGREE SIGN",
        0xB1: "PLUS-MINUS SIGN", 0xD7: "MULTIPLICATION SIGN", 0xF7: "DIVISION SIGN",
        0x20AC: "EURO SIGN", 0x2190: "LEFTWARDS ARROW", 0x2191: "UPWARDS ARROW",
        0x2192: "RIGHTWARDS ARROW", 0x2193: "DOWNWARDS ARROW", 0x2194: "LEFT RIGHT ARROW",
        0x2200: "FOR ALL", 0x2202: "PARTIAL DIFFERENTIAL", 0x2203: "THERE EXISTS",
        0x2205: "EMPTY SET", 0x2208: "ELEMENT OF", 0x220F: "N-ARY PRODUCT", 0x2211: "N-ARY SUMMATION",
        0x221A: "SQUARE ROOT", 0x221E: "INFINITY", 0x222B: "INTEGRAL", 0x2248: "ALMOST EQUAL TO",
        0x2260: "NOT EQUAL TO", 0x2264: "LESS-THAN OR EQUAL TO", 0x2265: "GREATER-THAN OR EQUAL TO",
        0x2500: "BOX DRAWINGS LIGHT HORIZONTAL", 0x2502: "BOX DRAWINGS LIGHT VERTICAL",
        0x250C: "BOX DRAWINGS LIGHT DOWN AND RIGHT", 0x2510: "BOX DRAWINGS LIGHT DOWN AND LEFT",
        0x2514: "BOX DRAWINGS LIGHT UP AND RIGHT", 0x2518: "BOX DRAWINGS LIGHT UP AND LEFT",
        0x2600: "BLACK SUN WITH RAYS", 0x2601: "CLOUD", 0x2602: "UMBRELLA", 0x2603: "SNOWMAN",
        0x2605: "BLACK STAR", 0x2606: "WHITE STAR", 0x2660: "BLACK SPADE SUIT",
        0x2663: "BLACK CLUB SUIT", 0x2665: "BLACK HEART SUIT", 0x2666: "BLACK DIAMOND SUIT",
        0x2713: "CHECK MARK", 0x2714: "HEAVY CHECK MARK", 0x2717: "BALLOT X", 0x2718: "HEAVY BALLOT X",
        0x1F600: "GRINNING FACE", 0x1F601: "BEAMING FACE WITH SMILING EYES",
        0x1F602: "FACE WITH TEARS OF JOY", 0x1F603: "GRINNING FACE WITH BIG EYES",
        0x1F604: "GRINNING FACE WITH SMILING EYES", 0x1F605: "GRINNING FACE WITH SWEAT",
        0x1F606: "GRINNING SQUINTING FACE", 0x1F609: "WINKING FACE", 0x1F60A: "SMILING FACE WITH SMILING EYES",
        0x1F60D: "SMILING FACE WITH HEART-EYES", 0x1F60E: "SMILING FACE WITH SUNGLASSES",
        0x1F610: "NEUTRAL FACE", 0x1F612: "UNAMUSED FACE", 0x1F621: "POUTING FACE",
        0x1F622: "CRYING FACE", 0x1F62D: "LOUDLY CRYING FACE", 0x1F631: "FACE SCREAMING IN FEAR",
        0x1F680: "ROCKET", 0x1F525: "FIRE", 0x2728: "SPARKLES", 0x1F44D: "THUMBS UP",
        0x1F44E: "THUMBS DOWN", 0x1F4BB: "PERSONAL COMPUTER", 0x1F511: "KEY"
      },

      unicodeDatabase: new Map(),
      unicodeDataLoaded: false,
      unicodeDataLoading: null,

      bidiDescriptions: {
        'L': 'Left-to-Right',
        'R': 'Right-to-Left',
        'AL': 'Arabic Letter',
        'EN': 'European Number',
        'ES': 'European Separator',
        'ET': 'European Terminator',
        'AN': 'Arabic Number',
        'CS': 'Common Separator',
        'NSM': 'Nonspacing Mark',
        'BN': 'Boundary Neutral',
        'B': 'Paragraph Separator',
        'S': 'Segment Separator',
        'WS': 'Whitespace',
        'ON': 'Other Neutral',
        'LRE': 'Left-to-Right Embedding',
        'LRO': 'Left-to-Right Override',
        'RLE': 'Right-to-Left Embedding',
        'RLO': 'Right-to-Left Override',
        'PDF': 'Pop Directional Format',
        'LRI': 'Left-to-Right Isolate',
        'RLI': 'Right-to-Left Isolate',
        'FSI': 'First Strong Isolate',
        'PDI': 'Pop Directional Isolate'
      },

      cccDescriptions: {
        '0': 'Spacing / Base',
        '1': 'Overlay',
        '7': 'Nukta',
        '8': 'Kana Voicing',
        '9': 'Virama',
        '200': 'Attached Below Left',
        '202': 'Attached Below',
        '214': 'Attached Above',
        '216': 'Attached Above Right',
        '218': 'Below Left',
        '220': 'Below',
        '222': 'Below Right',
        '224': 'Left',
        '226': 'Right',
        '228': 'Above Left',
        '230': 'Above',
        '232': 'Above Right',
        '233': 'Double Below',
        '234': 'Double Above',
        '240': 'Iota Subscript'
      },

      categoryDescriptions: {
        'Lu': 'Letter, uppercase',
        'Ll': 'Letter, lowercase',
        'Lt': 'Letter, titlecase',
        'Lm': 'Letter, modifier',
        'Lo': 'Letter, other',
        'Mn': 'Mark, nonspacing',
        'Mc': 'Mark, spacing combining',
        'Me': 'Mark, enclosing',
        'Nd': 'Number, decimal digit',
        'Nl': 'Number, letter',
        'No': 'Number, other',
        'Pc': 'Punctuation, connector',
        'Pd': 'Punctuation, dash',
        'Ps': 'Punctuation, open',
        'Pe': 'Punctuation, close',
        'Pi': 'Punctuation, initial quote',
        'Pf': 'Punctuation, final quote',
        'Po': 'Punctuation, other',
        'Sm': 'Symbol, math',
        'Sc': 'Symbol, currency',
        'Sk': 'Symbol, modifier',
        'So': 'Symbol, other',
        'Zs': 'Separator, space',
        'Zl': 'Separator, line',
        'Zp': 'Separator, paragraph',
        'Cc': 'Other, control',
        'Cf': 'Other, format',
        'Cs': 'Other, surrogate',
        'Co': 'Other, private use',
        'Cn': 'Other, unassigned'
      },

      eastAsianWidthDescriptions: {
        'A': 'Ambiguous',
        'F': 'Fullwidth',
        'H': 'Halfwidth',
        'N': 'Neutral',
        'Na': 'Narrow',
        'W': 'Wide'
      },

      lineBreakDescriptions: {
        'BK': 'Mandatory Break', 'CR': 'Carriage Return', 'LF': 'Line Feed', 'CM': 'Combining Mark',
        'NL': 'Next Line', 'SG': 'Surrogate', 'WJ': 'Word Joiner', 'ZW': 'Zero Width Space',
        'GL': 'Non-breaking ("Glue")', 'SP': 'Space', 'B2': 'Break Opportunity Before and After',
        'BA': 'Break After', 'BB': 'Break Before', 'HY': 'Hyphen', 'CB': 'Contingent Break Opportunity',
        'CL': 'Close Punctuation', 'CP': 'Close Parenthesis', 'EX': 'Exclamation / Interrogation',
        'IN': 'Inseparable', 'NS': 'Nonstarter', 'OP': 'Open Punctuation', 'QU': 'Quotation',
        'IS': 'Infix Numeric Separator', 'NU': 'Numeric', 'PO': 'Postfix Numeric', 'PR': 'Prefix Numeric',
        'SY': 'Symbols Allowing Break After', 'AI': 'Ambiguous (Alphabetic or Ideographic)',
        'AL': 'Alphabetic', 'HL': 'Hebrew Letter', 'ID': 'Ideographic', 'RI': 'Regional Indicator',
        'EB': 'Emoji Base', 'EM': 'Emoji Modifier', 'ZWJ': 'Zero Width Joiner', 'XX': 'Unknown'
      },

      _loadScriptAsset(src, onLoaded) {
        if (typeof document === 'undefined') return Promise.resolve(typeof onLoaded === 'function' ? onLoaded() : null);
        return new Promise((resolve) => {
          const existing = document.querySelector(`script[src="${src}"]`) || document.querySelector(`script[src="./${src}"]`);
          if (existing) {
            resolve(typeof onLoaded === 'function' ? onLoaded() : null);
            return;
          }
          const script = document.createElement('script');
          script.src = src;
          script.onload = () => {
            resolve(typeof onLoaded === 'function' ? onLoaded() : null);
          };
          script.onerror = () => {
            if (!src.startsWith('./') && !src.startsWith('/')) {
              const fallback = document.createElement('script');
              fallback.src = './' + src;
              fallback.onload = () => resolve(typeof onLoaded === 'function' ? onLoaded() : null);
              fallback.onerror = () => resolve(typeof onLoaded === 'function' ? onLoaded() : null);
              document.head.appendChild(fallback);
              return;
            }
            resolve(typeof onLoaded === 'function' ? onLoaded() : null);
          };
          document.head.appendChild(script);
        });
      },

      loadCoreProps(url = 'files/unicode-data/core-props.json') {
        if (this.corePropsLoaded) return Promise.resolve(this.coreProps);
        if (this.corePropsLoading) return this.corePropsLoading;

        if (typeof window !== 'undefined' && window.__UNICODE_CORE_PROPS__) {
          this.coreProps = window.__UNICODE_CORE_PROPS__;
          this.corePropsLoaded = true;
          this._dispatchCorePropsLoaded();
          return Promise.resolve(this.coreProps);
        }

        if (typeof require === 'function' && typeof process !== 'undefined' && process.versions && process.versions.node) {
          try {
            const fs = require('fs');
            const path = require('path');
            const candidates = [
              path.resolve(process.cwd(), url),
              path.resolve(process.cwd(), 'files/unicode-data/core-props.json'),
              typeof __dirname !== 'undefined' ? path.resolve(__dirname, '../files/unicode-data/core-props.json') : null
            ].filter(Boolean);
            for (const p of candidates) {
              if (fs.existsSync(p)) {
                this.coreProps = JSON.parse(fs.readFileSync(p, 'utf8'));
                this.corePropsLoaded = true;
                return Promise.resolve(this.coreProps);
              }
            }
          } catch (e) {}
        }

        if (typeof fetch === 'function' && typeof window !== 'undefined' && window.location && window.location.protocol !== 'file:') {
          this.corePropsLoading = fetch(url)
            .then(res => {
              if (!res.ok) throw new Error(`HTTP ${res.status}`);
              return res.json();
            })
            .then(data => {
              this.coreProps = data;
              this.corePropsLoaded = true;
              this._dispatchCorePropsLoaded();
              return data;
            })
            .catch(() => this._loadScriptAsset('files/unicode-data/core-props.js', () => {
              this.coreProps = window.__UNICODE_CORE_PROPS__;
              this.corePropsLoaded = !!this.coreProps;
              if (this.corePropsLoaded) this._dispatchCorePropsLoaded();
              return this.coreProps;
            }))
            .finally(() => {
              this.corePropsLoading = null;
            });
          return this.corePropsLoading;
        }

        this.corePropsLoading = this._loadScriptAsset('files/unicode-data/core-props.js', () => {
          this.coreProps = window.__UNICODE_CORE_PROPS__;
          this.corePropsLoaded = !!this.coreProps;
          if (this.corePropsLoaded) this._dispatchCorePropsLoaded();
          return this.coreProps;
        }).finally(() => {
          this.corePropsLoading = null;
        });
        return this.corePropsLoading;
      },

      _dispatchCorePropsLoaded() {
        if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
          try {
            window.dispatchEvent(new CustomEvent('coreprops-loaded', { detail: { coreProps: this.coreProps } }));
          } catch (e) {}
        }
      },

      loadUnicodeData(url = 'files/UnicodeData.txt') {
        const corePromise = this.loadCoreProps();

        if (this.unicodeDataLoaded) return corePromise.then(() => true);
        if (this.unicodeDataLoading) return Promise.all([corePromise, this.unicodeDataLoading]).then(() => true);

        if (typeof window !== 'undefined' && window.__UNICODEDATA_RAW__) {
          this.parseUnicodeData(window.__UNICODEDATA_RAW__);
          this.unicodeDataLoaded = true;
          return corePromise.then(() => true);
        }

        if (typeof require === 'function' && typeof process !== 'undefined' && process.versions && process.versions.node) {
          try {
            const fs = require('fs');
            const path = require('path');
            const candidates = [
              path.resolve(process.cwd(), 'files/UnicodeData.txt'),
              path.resolve(process.cwd(), '../files/UnicodeData.txt'),
              typeof __dirname !== 'undefined' ? path.resolve(__dirname, '../files/UnicodeData.txt') : null,
              typeof __dirname !== 'undefined' ? path.resolve(__dirname, 'files/UnicodeData.txt') : null,
              './files/UnicodeData.txt',
              'files/UnicodeData.txt'
            ].filter(Boolean);
            for (let i = 0; i < candidates.length; i++) {
              if (fs.existsSync(candidates[i])) {
                this.parseUnicodeData(fs.readFileSync(candidates[i], 'utf8'));
                this.unicodeDataLoaded = true;
                return corePromise.then(() => true);
              }
            }
          } catch (e) { }
        }

        if (typeof fetch === 'function' && typeof window !== 'undefined' && window.location && window.location.protocol !== 'file:') {
          this.unicodeDataLoading = fetch(url)
            .then(res => {
              if (!res.ok) throw new Error(`HTTP ${res.status}`);
              return res.text();
            })
            .then(text => {
              this.parseUnicodeData(text);
              return true;
            })
            .catch(() => this._loadScriptAsset('files/unicode-data/unicodedata.js', () => {
              if (typeof window !== 'undefined' && window.__UNICODEDATA_RAW__) {
                this.parseUnicodeData(window.__UNICODEDATA_RAW__);
                return true;
              }
              return false;
            }))
            .finally(() => {
              this.unicodeDataLoading = null;
            });
          return Promise.all([corePromise, this.unicodeDataLoading]).then(() => true);
        }

        this.unicodeDataLoading = this._loadScriptAsset('files/unicode-data/unicodedata.js', () => {
          if (typeof window !== 'undefined' && window.__UNICODEDATA_RAW__) {
            this.parseUnicodeData(window.__UNICODEDATA_RAW__);
            return true;
          }
          return false;
        }).finally(() => {
          this.unicodeDataLoading = null;
        });

        return Promise.all([corePromise, this.unicodeDataLoading]).then(() => true);
      },

      binarySearchRange(ranges, cp) {
        if (!ranges || !ranges.length) return null;
        let low = 0, high = ranges.length - 1;
        while (low <= high) {
          const mid = (low + high) >> 1;
          const r = ranges[mid];
          if (cp < r[0]) {
            high = mid - 1;
          } else if (cp > r[1]) {
            low = mid + 1;
          } else {
            return r[2];
          }
        }
        return null;
      },

      parseUnicodeData(text) {
        if (!text || typeof text !== 'string') return;
        const lines = text.split('\n');
        for (let i = 0; i < lines.length; i++) {
          const line = lines[i].trim();
          if (!line) continue;
          const p = line.split(';');
          if (p.length < 14) continue;
          const cp = parseInt(p[0], 16);
          if (isNaN(cp)) continue;

          this.unicodeDatabase.set(cp, [
            p[1],  // 0: name
            p[2],  // 1: category
            p[3],  // 2: ccc
            p[4],  // 3: bidi
            p[5],  // 4: decomp
            p[6],  // 5: dec digit
            p[7],  // 6: digit
            p[8],  // 7: numeric
            p[9],  // 8: mirrored
            p[10], // 9: old name
            p[11], // 10: comment
            p[12], // 11: upper
            p[13], // 12: lower
            p[14]  // 13: title
          ]);
        }
        this.unicodeDataLoaded = true;
        if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
          try {
            window.dispatchEvent(new CustomEvent('unicodedata-loaded', { detail: { count: this.unicodeDatabase.size } }));
          } catch (e) { }
        }
      },

      // On-demand intelligence loaders
      ensureUnihan(cp) {
        const isBmp = cp <= 0xFFFF;
        const cacheProp = isBmp ? 'unihanBmpCache' : 'unihanExtCache';
        const globalProp = isBmp ? '__UNIHAN_BMP__' : '__UNIHAN_EXT__';
        const jsonFile = isBmp ? 'files/unicode-data/unihan-bmp.json' : 'files/unicode-data/unihan-ext.json';
        const jsFile = isBmp ? 'files/unicode-data/unihan-bmp.js' : 'files/unicode-data/unihan-ext.js';

        if (this[cacheProp]) return Promise.resolve(this[cacheProp][cp] || this[cacheProp][String(cp)] || null);
        if (typeof window !== 'undefined' && window[globalProp]) {
          this[cacheProp] = window[globalProp];
          return Promise.resolve(this[cacheProp][cp] || this[cacheProp][String(cp)] || null);
        }
        if (typeof require === 'function' && typeof process !== 'undefined' && process.versions && process.versions.node) {
          try {
            const fs = require('fs');
            const path = require('path');
            const candidates = [
              path.resolve(process.cwd(), jsonFile),
              typeof __dirname !== 'undefined' ? path.resolve(__dirname, '../' + jsonFile) : null
            ].filter(Boolean);
            for (const p of candidates) {
              if (fs.existsSync(p)) {
                this[cacheProp] = JSON.parse(fs.readFileSync(p, 'utf8'));
                return Promise.resolve(this[cacheProp][cp] || this[cacheProp][String(cp)] || null);
              }
            }
          } catch (e) {}
        }
        if (typeof fetch === 'function' && typeof window !== 'undefined' && window.location && window.location.protocol !== 'file:') {
          return fetch(jsonFile)
            .then(r => {
              if (!r.ok) throw new Error(`HTTP ${r.status}`);
              return r.json();
            })
            .then(data => {
              this[cacheProp] = data;
              return data[cp] || data[String(cp)] || null;
            })
            .catch(() => this._loadScriptAsset(jsFile, () => {
              this[cacheProp] = window[globalProp];
              return this[cacheProp] ? (this[cacheProp][cp] || this[cacheProp][String(cp)] || null) : null;
            }));
        }
        return this._loadScriptAsset(jsFile, () => {
          this[cacheProp] = window[globalProp];
          return this[cacheProp] ? (this[cacheProp][cp] || this[cacheProp][String(cp)] || null) : null;
        });
      },

      ensureRSIndex() {
        if (this.rsIndexCache) return Promise.resolve(this.rsIndexCache);
        if (typeof window !== 'undefined' && window.__UNICODE_RSINDEX__) {
          this.rsIndexCache = window.__UNICODE_RSINDEX__;
          return Promise.resolve(this.rsIndexCache);
        }
        if (typeof require === 'function' && typeof process !== 'undefined' && process.versions && process.versions.node) {
          try {
            const fs = require('fs');
            const path = require('path');
            const candidates = [
              path.resolve(process.cwd(), 'files/unicode-data/rsindex.json'),
              typeof __dirname !== 'undefined' ? path.resolve(__dirname, '../files/unicode-data/rsindex.json') : null
            ].filter(Boolean);
            for (const p of candidates) {
              if (fs.existsSync(p)) {
                this.rsIndexCache = JSON.parse(fs.readFileSync(p, 'utf8'));
                return Promise.resolve(this.rsIndexCache);
              }
            }
          } catch (e) {}
        }
        if (typeof fetch === 'function' && typeof window !== 'undefined' && window.location && window.location.protocol !== 'file:') {
          return fetch('files/unicode-data/rsindex.json')
            .then(r => {
              if (!r.ok) throw new Error(`HTTP ${r.status}`);
              return r.json();
            })
            .then(data => {
              this.rsIndexCache = data;
              return data;
            })
            .catch(() => this._loadScriptAsset('files/unicode-data/rsindex.js', () => {
              this.rsIndexCache = window.__UNICODE_RSINDEX__;
              return this.rsIndexCache;
            }));
        }
        return this._loadScriptAsset('files/unicode-data/rsindex.js', () => {
          this.rsIndexCache = window.__UNICODE_RSINDEX__;
          return this.rsIndexCache;
        });
      },

      findRadicalForCodePoint(cp) {
        if (!this.rsIndexCache) {
          if (typeof window !== 'undefined' && window.__UNICODE_RSINDEX__) {
            this.rsIndexCache = window.__UNICODE_RSINDEX__;
          }
        }
        if (!this.rsIndexCache) return null;
        if (!this._rsCpMap) {
          const map = new Map();
          for (let r = 0; r < this.rsIndexCache.length; r++) {
            const rad = this.rsIndexCache[r];
            for (let g = 0; g < rad.groups.length; g++) {
              const grp = rad.groups[g];
              for (let i = 0; i < grp.cps.length; i++) {
                map.set(grp.cps[i], { rad: rad.num, s: grp.s, radChar: rad.char, radName: rad.name });
              }
            }
          }
          this._rsCpMap = map;
        }
        return this._rsCpMap.get(cp) || null;
      },

      ensurePedagogy() {
        if (this.cjkPedagogyCache) return Promise.resolve(this.cjkPedagogyCache);
        if (typeof window !== 'undefined' && window.__CJK_PEDAGOGY__) {
          this.cjkPedagogyCache = window.__CJK_PEDAGOGY__;
          return Promise.resolve(this.cjkPedagogyCache);
        }
        if (typeof require === 'function' && typeof process !== 'undefined' && process.versions && process.versions.node) {
          try {
            const fs = require('fs');
            const path = require('path');
            const candidates = [
              path.resolve(process.cwd(), 'files/unicode-data/cjk-pedagogy.json'),
              typeof __dirname !== 'undefined' ? path.resolve(__dirname, '../files/unicode-data/cjk-pedagogy.json') : null
            ].filter(Boolean);
            for (const p of candidates) {
              if (fs.existsSync(p)) {
                this.cjkPedagogyCache = JSON.parse(fs.readFileSync(p, 'utf8'));
                return Promise.resolve(this.cjkPedagogyCache);
              }
            }
          } catch (e) {}
        }
        if (typeof fetch === 'function' && typeof window !== 'undefined' && window.location && window.location.protocol !== 'file:') {
          return fetch('files/unicode-data/cjk-pedagogy.json')
            .then(r => {
              if (!r.ok) throw new Error(`HTTP ${r.status}`);
              return r.json();
            })
            .then(data => {
              this.cjkPedagogyCache = data;
              return data;
            })
            .catch(() => this._loadScriptAsset('files/unicode-data/cjk-pedagogy.js', () => {
              this.cjkPedagogyCache = window.__CJK_PEDAGOGY__;
              return this.cjkPedagogyCache;
            }));
        }
        return this._loadScriptAsset('files/unicode-data/cjk-pedagogy.js', () => {
          this.cjkPedagogyCache = window.__CJK_PEDAGOGY__;
          return this.cjkPedagogyCache;
        });
      },

      getPedagogicalInfo(cp) {
        if (!this.cjkPedagogyCache && typeof window !== 'undefined' && window.__CJK_PEDAGOGY__) {
          this.cjkPedagogyCache = window.__CJK_PEDAGOGY__;
        }
        if (!this.cjkPedagogyCache || !this.cjkPedagogyCache.characters) return null;
        return this.cjkPedagogyCache.characters[cp] || this.cjkPedagogyCache.characters[String(cp)] || null;
      },

      ensureStrokes(cp) {
        if (this.cjkStrokesCache && (this.cjkStrokesCache[cp] || this.cjkStrokesCache[String(cp)])) {
          return Promise.resolve(this.cjkStrokesCache[cp] || this.cjkStrokesCache[String(cp)]);
        }
        if (typeof window !== 'undefined' && window.__CJK_STROKES__) {
          this.cjkStrokesCache = window.__CJK_STROKES__;
          if (this.cjkStrokesCache[cp] || this.cjkStrokesCache[String(cp)]) {
            return Promise.resolve(this.cjkStrokesCache[cp] || this.cjkStrokesCache[String(cp)]);
          }
        }
        if (typeof require === 'function' && typeof process !== 'undefined' && process.versions && process.versions.node) {
          try {
            const fs = require('fs');
            const path = require('path');
            const candidates = [
              path.resolve(process.cwd(), 'files/unicode-data/cjk-strokes.json'),
              typeof __dirname !== 'undefined' ? path.resolve(__dirname, '../files/unicode-data/cjk-strokes.json') : null
            ].filter(Boolean);
            for (const p of candidates) {
              if (fs.existsSync(p)) {
                this.cjkStrokesCache = JSON.parse(fs.readFileSync(p, 'utf8'));
                return Promise.resolve(this.cjkStrokesCache[cp] || this.cjkStrokesCache[String(cp)] || null);
              }
            }
          } catch (e) {}
        }

        const fallbackFetch = () => {
          const hex5 = cp.toString(16).toLowerCase().padStart(5, '0');
          const kvgUrl = `https://raw.githubusercontent.com/KanjiVG/kanjivg/master/kanji/${hex5}.svg`;
          if (typeof fetch === 'function') {
            return fetch(kvgUrl)
              .then(r => {
                if (!r.ok) throw new Error('Not found in KanjiVG');
                return r.text();
              })
              .then(svgText => {
                const strokes = [];
                const regex = /<path[^>]+d="([^"]+)"/g;
                let m;
                while ((m = regex.exec(svgText)) !== null) {
                  strokes.push(m[1]);
                }
                if (strokes.length > 0) {
                  const entry = { s: strokes, isKvg: true };
                  if (!this.cjkStrokesCache) this.cjkStrokesCache = {};
                  this.cjkStrokesCache[cp] = entry;
                  return entry;
                }
                return null;
              })
              .catch(() => null);
          }
          return Promise.resolve(null);
        };

        if (!this.cjkStrokesCache) {
          if (typeof fetch === 'function' && typeof window !== 'undefined' && window.location && window.location.protocol !== 'file:') {
            return fetch('files/unicode-data/cjk-strokes.json')
              .then(r => r.json())
              .then(data => {
                this.cjkStrokesCache = data;
                return data[cp] || data[String(cp)] || fallbackFetch();
              })
              .catch(() => this._loadScriptAsset('files/unicode-data/cjk-strokes.js', () => {
                this.cjkStrokesCache = window.__CJK_STROKES__ || {};
                return this.cjkStrokesCache[cp] || this.cjkStrokesCache[String(cp)] || fallbackFetch();
              }));
          }
          return this._loadScriptAsset('files/unicode-data/cjk-strokes.js', () => {
            this.cjkStrokesCache = window.__CJK_STROKES__ || {};
            return this.cjkStrokesCache[cp] || this.cjkStrokesCache[String(cp)] || fallbackFetch();
          });
        }

        return fallbackFetch();
      },

      decomposeWord(str) {
        if (!str || typeof str !== 'string') return [];
        const chars = Array.from(str);
        return chars.map(ch => {
          const cp = ch.codePointAt(0);
          return {
            char: ch,
            cp,
            hex: 'U+' + cp.toString(16).toUpperCase().padStart(4, '0'),
            pedagogy: this.getPedagogicalInfo(cp)
          };
        });
      },

      ensureUnikemet(cp) {
        if (this.unikemetCache) return Promise.resolve(this.unikemetCache[cp] || this.unikemetCache[String(cp)] || null);
        if (typeof window !== 'undefined' && window.__UNICODE_KEMET__) {
          this.unikemetCache = window.__UNICODE_KEMET__;
          return Promise.resolve(this.unikemetCache[cp] || this.unikemetCache[String(cp)] || null);
        }
        if (typeof require === 'function' && typeof process !== 'undefined' && process.versions && process.versions.node) {
          try {
            const fs = require('fs');
            const path = require('path');
            const candidates = [
              path.resolve(process.cwd(), 'files/unicode-data/unikemet.json'),
              typeof __dirname !== 'undefined' ? path.resolve(__dirname, '../files/unicode-data/unikemet.json') : null
            ].filter(Boolean);
            for (const p of candidates) {
              if (fs.existsSync(p)) {
                this.unikemetCache = JSON.parse(fs.readFileSync(p, 'utf8'));
                return Promise.resolve(this.unikemetCache[cp] || this.unikemetCache[String(cp)] || null);
              }
            }
          } catch (e) {}
        }
        if (typeof fetch === 'function' && typeof window !== 'undefined' && window.location && window.location.protocol !== 'file:') {
          return fetch('files/unicode-data/unikemet.json')
            .then(r => {
              if (!r.ok) throw new Error(`HTTP ${r.status}`);
              return r.json();
            })
            .then(data => {
              this.unikemetCache = data;
              return data[cp] || data[String(cp)] || null;
            })
            .catch(() => this._loadScriptAsset('files/unicode-data/unikemet.js', () => {
              this.unikemetCache = window.__UNICODE_KEMET__;
              return this.unikemetCache ? (this.unikemetCache[cp] || this.unikemetCache[String(cp)] || null) : null;
            }));
        }
        return this._loadScriptAsset('files/unicode-data/unikemet.js', () => {
          this.unikemetCache = window.__UNICODE_KEMET__;
          return this.unikemetCache ? (this.unikemetCache[cp] || this.unikemetCache[String(cp)] || null) : null;
        });
      },

      ensureNamesList(cp) {
        if (this.namesListCache) return Promise.resolve(this.namesListCache[cp] || this.namesListCache[String(cp)] || null);
        if (typeof window !== 'undefined' && window.__UNICODE_NAMESLIST__) {
          this.namesListCache = window.__UNICODE_NAMESLIST__;
          return Promise.resolve(this.namesListCache[cp] || this.namesListCache[String(cp)] || null);
        }
        if (typeof require === 'function' && typeof process !== 'undefined' && process.versions && process.versions.node) {
          try {
            const fs = require('fs');
            const path = require('path');
            const candidates = [
              path.resolve(process.cwd(), 'files/unicode-data/nameslist.json'),
              typeof __dirname !== 'undefined' ? path.resolve(__dirname, '../files/unicode-data/nameslist.json') : null
            ].filter(Boolean);
            for (const p of candidates) {
              if (fs.existsSync(p)) {
                this.namesListCache = JSON.parse(fs.readFileSync(p, 'utf8'));
                return Promise.resolve(this.namesListCache[cp] || this.namesListCache[String(cp)] || null);
              }
            }
          } catch (e) {}
        }
        if (typeof fetch === 'function' && typeof window !== 'undefined' && window.location && window.location.protocol !== 'file:') {
          return fetch('files/unicode-data/nameslist.json')
            .then(r => {
              if (!r.ok) throw new Error(`HTTP ${r.status}`);
              return r.json();
            })
            .then(data => {
              this.namesListCache = data;
              return data[cp] || data[String(cp)] || null;
            })
            .catch(() => this._loadScriptAsset('files/unicode-data/nameslist.js', () => {
              this.namesListCache = window.__UNICODE_NAMESLIST__;
              return this.namesListCache ? (this.namesListCache[cp] || this.namesListCache[String(cp)] || null) : null;
            }));
        }
        return this._loadScriptAsset('files/unicode-data/nameslist.js', () => {
          this.namesListCache = window.__UNICODE_NAMESLIST__;
          return this.namesListCache ? (this.namesListCache[cp] || this.namesListCache[String(cp)] || null) : null;
        });
      },

      ensureSecurity(cp) {
        const resolveSec = (data) => {
          if (!data) return { confusable: null, idStatus: 'Default' };
          const conf = (data.confusables && (data.confusables[cp] || data.confusables[String(cp)])) || null;
          const idSt = this.binarySearchRange(data.id_status, cp);
          return { confusable: conf, idStatus: idSt || 'Default' };
        };

        if (this.securityCache) return Promise.resolve(resolveSec(this.securityCache));
        if (typeof window !== 'undefined' && window.__UNICODE_SECURITY__) {
          this.securityCache = window.__UNICODE_SECURITY__;
          return Promise.resolve(resolveSec(this.securityCache));
        }
        if (typeof require === 'function' && typeof process !== 'undefined' && process.versions && process.versions.node) {
          try {
            const fs = require('fs');
            const path = require('path');
            const candidates = [
              path.resolve(process.cwd(), 'files/unicode-data/security.json'),
              typeof __dirname !== 'undefined' ? path.resolve(__dirname, '../files/unicode-data/security.json') : null
            ].filter(Boolean);
            for (const p of candidates) {
              if (fs.existsSync(p)) {
                this.securityCache = JSON.parse(fs.readFileSync(p, 'utf8'));
                return Promise.resolve(resolveSec(this.securityCache));
              }
            }
          } catch (e) {}
        }
        if (typeof fetch === 'function' && typeof window !== 'undefined' && window.location && window.location.protocol !== 'file:') {
          return fetch('files/unicode-data/security.json')
            .then(r => {
              if (!r.ok) throw new Error(`HTTP ${r.status}`);
              return r.json();
            })
            .then(data => {
              this.securityCache = data;
              return resolveSec(data);
            })
            .catch(() => this._loadScriptAsset('files/unicode-data/security.js', () => {
              this.securityCache = window.__UNICODE_SECURITY__;
              return resolveSec(this.securityCache);
            }));
        }
        return this._loadScriptAsset('files/unicode-data/security.js', () => {
          this.securityCache = window.__UNICODE_SECURITY__;
          return resolveSec(this.securityCache);
        });
      },

      ensureEmoji(cp) {
        if (this.emojiCache) return Promise.resolve(this.emojiCache[cp] || this.emojiCache[String(cp)] || null);
        if (typeof window !== 'undefined' && window.__UNICODE_EMOJI__) {
          this.emojiCache = window.__UNICODE_EMOJI__;
          return Promise.resolve(this.emojiCache[cp] || this.emojiCache[String(cp)] || null);
        }
        if (typeof require === 'function' && typeof process !== 'undefined' && process.versions && process.versions.node) {
          try {
            const fs = require('fs');
            const path = require('path');
            const candidates = [
              path.resolve(process.cwd(), 'files/unicode-data/emoji.json'),
              typeof __dirname !== 'undefined' ? path.resolve(__dirname, '../files/unicode-data/emoji.json') : null
            ].filter(Boolean);
            for (const p of candidates) {
              if (fs.existsSync(p)) {
                this.emojiCache = JSON.parse(fs.readFileSync(p, 'utf8'));
                return Promise.resolve(this.emojiCache[cp] || this.emojiCache[String(cp)] || null);
              }
            }
          } catch (e) {}
        }
        if (typeof fetch === 'function' && typeof window !== 'undefined' && window.location && window.location.protocol !== 'file:') {
          return fetch('files/unicode-data/emoji.json')
            .then(r => {
              if (!r.ok) throw new Error(`HTTP ${r.status}`);
              return r.json();
            })
            .then(data => {
              this.emojiCache = data;
              return data[cp] || data[String(cp)] || null;
            })
            .catch(() => this._loadScriptAsset('files/unicode-data/emoji.js', () => {
              this.emojiCache = window.__UNICODE_EMOJI__;
              return this.emojiCache ? (this.emojiCache[cp] || this.emojiCache[String(cp)] || null) : null;
            }));
        }
        return this._loadScriptAsset('files/unicode-data/emoji.js', () => {
          this.emojiCache = window.__UNICODE_EMOJI__;
          return this.emojiCache ? (this.emojiCache[cp] || this.emojiCache[String(cp)] || null) : null;
        });
      },

getUnicodeBlock(cp) {
        for (let i = 0; i < this.blocks.length; i++) {
          const b = this.blocks[i];
          if (cp >= b.start && cp <= b.end) return b;
        }
        const plane = cp >> 16;
        const pageStart = cp & ~0xFF;
        return {
          name: `Unassigned / Custom Block (Plane ${plane})`,
          start: pageStart,
          end: Math.min(pageStart + 0xFF, (plane + 1) * 0x10000 - 1),
          plane: plane
        };
      },

      getUnicodePlane(cp) {
        const pId = cp >> 16;
        for (let i = 0; i < this.planes.length; i++) {
          if (this.planes[i].id === pId) return this.planes[i];
        }
        return { id: pId, name: `Plane ${pId}`, range: [pId * 0x10000, ((pId + 1) * 0x10000) - 1] };
      },

      getUnicodeCategory(cp) {
        if ((cp >= 0x00 && cp <= 0x1F) || (cp >= 0x7F && cp <= 0x9F)) {
          return { code: 'Cc', name: 'Other, control' };
        }
        if (cp >= 0xD800 && cp <= 0xDFFF) {
          return { code: 'Cs', name: 'Other, surrogate' };
        }
        if ((cp >= 0xE000 && cp <= 0xF8FF) || (cp >= 0xF0000 && cp <= 0x10FFFF)) {
          return { code: 'Co', name: 'Other, private use' };
        }
        let ch;
        try { ch = String.fromCodePoint(cp); } catch (e) { return { code: 'Cn', name: 'Other, unassigned' }; }

        const catMap = [
          ['Lu', 'Letter, uppercase', /^\p{Lu}$/u],
          ['Ll', 'Letter, lowercase', /^\p{Ll}$/u],
          ['Lt', 'Letter, titlecase', /^\p{Lt}$/u],
          ['Lm', 'Letter, modifier', /^\p{Lm}$/u],
          ['Lo', 'Letter, other', /^\p{Lo}$/u],
          ['Mn', 'Mark, nonspacing', /^\p{Mn}$/u],
          ['Mc', 'Mark, spacing combining', /^\p{Mc}$/u],
          ['Me', 'Mark, enclosing', /^\p{Me}$/u],
          ['Nd', 'Number, decimal digit', /^\p{Nd}$/u],
          ['Nl', 'Number, letter', /^\p{Nl}$/u],
          ['No', 'Number, other', /^\p{No}$/u],
          ['Pc', 'Punctuation, connector', /^\p{Pc}$/u],
          ['Pd', 'Punctuation, dash', /^\p{Pd}$/u],
          ['Ps', 'Punctuation, open', /^\p{Ps}$/u],
          ['Pe', 'Punctuation, close', /^\p{Pe}$/u],
          ['Pi', 'Punctuation, initial quote', /^\p{Pi}$/u],
          ['Pf', 'Punctuation, final quote', /^\p{Pf}$/u],
          ['Po', 'Punctuation, other', /^\p{Po}$/u],
          ['Sm', 'Symbol, math', /^\p{Sm}$/u],
          ['Sc', 'Symbol, currency', /^\p{Sc}$/u],
          ['Sk', 'Symbol, modifier', /^\p{Sk}$/u],
          ['So', 'Symbol, other', /^\p{So}$/u],
          ['Zs', 'Separator, space', /^\p{Zs}$/u],
          ['Zl', 'Separator, line', /^\p{Zl}$/u],
          ['Zp', 'Separator, paragraph', /^\p{Zp}$/u],
          ['Cc', 'Other, control', /^\p{Cc}$/u],
          ['Cf', 'Other, format', /^\p{Cf}$/u]
        ];

        for (let i = 0; i < catMap.length; i++) {
          if (catMap[i][2].test(ch)) return { code: catMap[i][0], name: catMap[i][1] };
        }
        return { code: 'Cn', name: 'Other, unassigned' };
      },

      getUnicodeScript(cp) {
        if (this.coreProps && this.coreProps.scripts) {
          const s = this.binarySearchRange(this.coreProps.scripts, cp);
          if (s) return s.replace(/_/g, ' ');
        }
        const block = this.getUnicodeBlock(cp);
        if (block && block.name) {
          const bn = block.name;
          if (bn.includes('Egyptian Hieroglyphs')) return 'Egyptian Hieroglyphs';
          if (bn.includes('Latin')) return 'Latin';
          if (bn.includes('Greek')) return 'Greek';
          if (bn.includes('Cyrillic')) return 'Cyrillic';
          if (bn.includes('Arabic')) return 'Arabic';
          if (bn.includes('Hebrew')) return 'Hebrew';
          if (bn.includes('Devanagari')) return 'Devanagari';
          if (bn.includes('Bengali')) return 'Bengali';
          if (bn.includes('Gurmukhi')) return 'Gurmukhi';
          if (bn.includes('Gujarati')) return 'Gujarati';
          if (bn.includes('Oriya')) return 'Oriya';
          if (bn.includes('Tamil')) return 'Tamil';
          if (bn.includes('Telugu')) return 'Telugu';
          if (bn.includes('Kannada')) return 'Kannada';
          if (bn.includes('Malayalam')) return 'Malayalam';
          if (bn.includes('Sinhala')) return 'Sinhala';
          if (bn.includes('Thai')) return 'Thai';
          if (bn.includes('Lao')) return 'Lao';
          if (bn.includes('Tibetan')) return 'Tibetan';
          if (bn.includes('Myanmar')) return 'Myanmar';
          if (bn.includes('Georgian')) return 'Georgian';
          if (bn.includes('Hangul')) return 'Hangul';
          if (bn.includes('Ethiopic')) return 'Ethiopic';
          if (bn.includes('Cherokee')) return 'Cherokee';
          if (bn.includes('Khmer')) return 'Khmer';
          if (bn.includes('Mongolian')) return 'Mongolian';
          if (bn.includes('Armenian')) return 'Armenian';
          if (bn.includes('CJK') || bn.includes('Kangxi') || bn.includes('Ideographic')) return 'Han';
          if (bn.includes('Hiragana')) return 'Hiragana';
          if (bn.includes('Katakana')) return 'Katakana';
        }
        let ch;
        try { ch = String.fromCodePoint(cp); } catch (e) { return 'Unknown'; }
        const scripts = [
          ['Latin', /^\p{sc=Latin}$/u],
          ['Greek', /^\p{sc=Greek}$/u],
          ['Cyrillic', /^\p{sc=Cyrillic}$/u],
          ['Arabic', /^\p{sc=Arabic}$/u],
          ['Hebrew', /^\p{sc=Hebrew}$/u],
          ['Devanagari', /^\p{sc=Devanagari}$/u],
          ['Bengali', /^\p{sc=Bengali}$/u],
          ['Gurmukhi', /^\p{sc=Gurmukhi}$/u],
          ['Gujarati', /^\p{sc=Gujarati}$/u],
          ['Oriya', /^\p{sc=Oriya}$/u],
          ['Tamil', /^\p{sc=Tamil}$/u],
          ['Telugu', /^\p{sc=Telugu}$/u],
          ['Kannada', /^\p{sc=Kannada}$/u],
          ['Malayalam', /^\p{sc=Malayalam}$/u],
          ['Sinhala', /^\p{sc=Sinhala}$/u],
          ['Thai', /^\p{sc=Thai}$/u],
          ['Tibetan', /^\p{sc=Tibetan}$/u],
          ['Myanmar', /^\p{sc=Myanmar}$/u],
          ['Georgian', /^\p{sc=Georgian}$/u],
          ['Hangul', /^\p{sc=Hangul}$/u],
          ['Han', /^\p{sc=Han}$/u],
          ['Hiragana', /^\p{sc=Hiragana}$/u],
          ['Katakana', /^\p{sc=Katakana}$/u],
          ['Armenian', /^\p{sc=Armenian}$/u],
          ['Ethiopic', /^\p{sc=Ethiopic}$/u],
          ['Cherokee', /^\p{sc=Cherokee}$/u],
          ['Khmer', /^\p{sc=Khmer}$/u],
          ['Mongolian', /^\p{sc=Mongolian}$/u],
          ['Common', /^\p{sc=Common}$/u],
          ['Inherited', /^\p{sc=Inherited}$/u]
        ];
        for (let i = 0; i < scripts.length; i++) {
          if (scripts[i][1].test(ch)) return scripts[i][0];
        }
        return 'Common';
      },

      getUnicodeAge(cp) {
        if (this.coreProps && this.coreProps.age) {
          const a = this.binarySearchRange(this.coreProps.age, cp);
          if (a) return a;
        }
        const block = this.getUnicodeBlock(cp);
        if (block && block.age) return block.age;
        return 'Unassigned';
      },

      getEastAsianWidth(cp) {
        let code = null;
        if (this.coreProps && this.coreProps.eaw) {
          code = this.binarySearchRange(this.coreProps.eaw, cp);
        }
        if (!code) {
          const block = this.getUnicodeBlock(cp);
          if (block && block.name && (block.name.includes('CJK') || block.name.includes('Hangul') || block.name.includes('Hiragana') || block.name.includes('Katakana') || block.name.includes('Bopomofo'))) {
            code = 'W';
          } else {
            code = 'N';
          }
        }
        return { code, name: this.eastAsianWidthDescriptions[code] || code };
      },

      getLineBreak(cp) {
        let code = null;
        if (this.coreProps && this.coreProps.lb) {
          code = this.binarySearchRange(this.coreProps.lb, cp);
        }
        if (!code) {
          const block = this.getUnicodeBlock(cp);
          if (block && block.name && block.name.includes('Egyptian')) code = 'AL';
          else code = 'XX';
        }
        return { code, name: this.lineBreakDescriptions[code] || code };
      },

      getIndicCategories(cp) {
        if (!this.coreProps) return null;
        const pos = this.coreProps.indic_pos ? this.binarySearchRange(this.coreProps.indic_pos, cp) : null;
        const syl = this.coreProps.indic_syl ? this.binarySearchRange(this.coreProps.indic_syl, cp) : null;
        if (!pos && !syl) return null;
        return { positional: pos, syllabic: syl };
      },

      getArabicShaping(cp) {
        if (!this.coreProps || !this.coreProps.arabic_shaping) return null;
        const sh = this.coreProps.arabic_shaping[cp] || this.coreProps.arabic_shaping[String(cp)];
        if (!sh) return null;
        return { joiningType: sh[0], joiningGroup: sh[1] };
      },

      getBidiMirroring(cp) {
        if (!this.coreProps || !this.coreProps.bidi_mirroring) return null;
        return this.coreProps.bidi_mirroring[cp] || this.coreProps.bidi_mirroring[String(cp)] || null;
      },

      getNameAliases(cp) {
        if (!this.coreProps || !this.coreProps.name_aliases) return [];
        return this.coreProps.name_aliases[cp] || this.coreProps.name_aliases[String(cp)] || [];
      },

getUnicodeCharName(cp, block) {
        if (this.charNames[cp]) return this.charNames[cp];
        const hex = cp.toString(16).toUpperCase().padStart(4, '0');

        // ASCII Letters and Digits
        if (cp >= 0x41 && cp <= 0x5A) return `LATIN CAPITAL LETTER ${String.fromCharCode(cp)}`;
        if (cp >= 0x61 && cp <= 0x7A) return `LATIN SMALL LETTER ${String.fromCharCode(cp).toUpperCase()}`;
        if (cp >= 0x30 && cp <= 0x39) return `DIGIT ${String.fromCharCode(cp)}`;

        // Greek Letters
        if (cp >= 0x391 && cp <= 0x3A9 && cp !== 0x3A2) {
          const names = ["ALPHA", "BETA", "GAMMA", "DELTA", "EPSILON", "ZETA", "ETA", "THETA", "IOTA", "KAPPA", "LAMBDA", "MU", "NU", "XI", "OMICRON", "PI", "RHO", "", "SIGMA", "TAU", "UPSILON", "PHI", "CHI", "PSI", "OMEGA"];
          const idx = cp - 0x391;
          if (names[idx]) return `GREEK CAPITAL LETTER ${names[idx]}`;
        }
        if (cp >= 0x3B1 && cp <= 0x3C9) {
          const names = ["ALPHA", "BETA", "GAMMA", "DELTA", "EPSILON", "ZETA", "ETA", "THETA", "IOTA", "KAPPA", "LAMBDA", "MU", "NU", "XI", "OMICRON", "PI", "RHO", "FINAL SIGMA", "SIGMA", "TAU", "UPSILON", "PHI", "CHI", "PSI", "OMEGA"];
          const idx = cp - 0x3B1;
          if (names[idx]) return `GREEK SMALL LETTER ${names[idx]}`;
        }

        // Cyrillic Letters
        if (cp >= 0x410 && cp <= 0x42F) {
          const cyr = ["A", "BE", "VE", "GHE", "DE", "IE", "ZHE", "ZE", "I", "SHORT I", "KA", "EL", "EM", "EN", "O", "PE", "ER", "ES", "TE", "U", "EF", "KHA", "TSE", "CHE", "SHA", "SHCHA", "HARD SIGN", "YERU", "SOFT SIGN", "E", "YU", "YA"];
          return `CYRILLIC CAPITAL LETTER ${cyr[cp - 0x410]}`;
        }
        if (cp >= 0x430 && cp <= 0x44F) {
          const cyr = ["A", "BE", "VE", "GHE", "DE", "IE", "ZHE", "ZE", "I", "SHORT I", "KA", "EL", "EM", "EN", "O", "PE", "ER", "ES", "TE", "U", "EF", "KHA", "TSE", "CHE", "SHA", "SHCHA", "HARD SIGN", "YERU", "SOFT SIGN", "E", "YU", "YA"];
          return `CYRILLIC SMALL LETTER ${cyr[cp - 0x430]}`;
        }

        // Algorithmic CJK
        if ((cp >= 0x4E00 && cp <= 0x9FFF) || (cp >= 0x3400 && cp <= 0x4DBF) || (cp >= 0x20000 && cp <= 0x2A6DF) || (cp >= 0x2A700 && cp <= 0x2B73F)) {
          return `CJK UNIFIED IDEOGRAPH-${hex}`;
        }

        // Algorithmic Hangul
        if (cp >= 0xAC00 && cp <= 0xD7AF) {
          return `HANGUL SYLLABLE-${hex}`;
        }

        // Egyptian Hieroglyphs (0x13000 - 0x1342F)
        if (cp >= 0x13000 && cp <= 0x1342F) {
          const idx = cp - 0x13000;
          const gCode = this.egyptianGardinerCodes && this.egyptianGardinerCodes[idx];
          if (gCode) return `EGYPTIAN HIEROGLYPH ${gCode}`;
          return `EGYPTIAN HIEROGLYPH U+${hex}`;
        }

        // Egyptian Hieroglyph Format Controls (0x13430 - 0x13455)
        if (cp >= 0x13430 && cp <= 0x13455) {
          const fmtNames = [
            "VERTICAL JOINER", "HORIZONTAL JOINER", "INSERT AT TOP START", "INSERT AT BOTTOM START",
            "INSERT AT TOP END", "INSERT AT BOTTOM END", "OVERLAY MIDDLE", "BEGIN SEGMENT",
            "END SEGMENT", "INSERT AT MIDDLE", "INSERT AT TOP", "INSERT AT BOTTOM",
            "BEGIN ENCLOSURE", "END ENCLOSURE", "BEGIN WALLED ENCLOSURE", "END WALLED ENCLOSURE",
            "MIRROR HORIZONTALLY", "FULL BLANK", "HALF BLANK", "LOST SIGN",
            "HALF LOST SIGN", "TALL LOST SIGN", "WIDE LOST SIGN", "MODIFIER DAMAGED AT TOP START",
            "MODIFIER DAMAGED AT BOTTOM START", "MODIFIER DAMAGED AT START", "MODIFIER DAMAGED AT TOP END", "MODIFIER DAMAGED AT TOP",
            "MODIFIER DAMAGED AT BOTTOM START AND TOP END", "MODIFIER DAMAGED AT START AND TOP", "MODIFIER DAMAGED AT BOTTOM END", "MODIFIER DAMAGED AT TOP START AND BOTTOM END",
            "MODIFIER DAMAGED AT BOTTOM", "MODIFIER DAMAGED AT START AND BOTTOM", "MODIFIER DAMAGED AT END", "MODIFIER DAMAGED AT TOP AND END",
            "MODIFIER DAMAGED AT BOTTOM AND END", "MODIFIER DAMAGED"
          ];
          const fmt = fmtNames[cp - 0x13430];
          if (fmt) return `EGYPTIAN HIEROGLYPH ${fmt}`;
        }

        // Egyptian Hieroglyphs Extended-A
        if (cp >= 0x13460 && cp <= 0x143FF) {
          return `EGYPTIAN HIEROGLYPH EXTENDED-A-${hex}`;
        }

        // Anatolian Hieroglyphs
        if (cp >= 0x14400 && cp <= 0x1467F) {
          return `ANATOLIAN HIEROGLYPH-${hex}`;
        }

        // Private Use & Surrogates
        if ((cp >= 0xE000 && cp <= 0xF8FF) || (cp >= 0xF0000 && cp <= 0x10FFFF)) {
          return `PRIVATE USE CHARACTER-${hex}`;
        }
        if (cp >= 0xD800 && cp <= 0xDFFF) {
          return `SURROGATE-${hex}`;
        }

        const blkName = block ? block.name.toUpperCase() : "UNICODE";
        return `${blkName} CHARACTER U+${hex}`;
      },

      getUnicodeCharInfo(cp) {
        if (typeof cp !== 'number' || isNaN(cp) || cp < 0 || cp > 0x10FFFF) {
          cp = 0x0020;
        }
        const hex = cp.toString(16).toUpperCase().padStart(4, '0');
        const formattedHex = 'U+' + hex;
        let char = '';
        try { char = String.fromCodePoint(cp); } catch (e) { char = ''; }

        const block = this.getUnicodeBlock(cp);
        const plane = this.getUnicodePlane(cp);

        // Check if rich record exists in UnicodeData database
        const uEntry = this.unicodeDatabase && this.unicodeDatabase.get(cp);

        let name = '';
        let category = null;
        let bidiClassCode = 'L';
        let bidiClassName = 'Left-to-Right';
        let combiningClassValue = '0';
        let combiningClassName = 'Spacing / Base';
        let decomposition = '';
        let numericValue = '';
        let bidiMirrored = false;
        let oldName = '';
        let upperMapping = '';
        let lowerMapping = '';
        let titleMapping = '';

        if (uEntry) {
          const rawName = uEntry[0];
          if (rawName === '<control>') {
            name = uEntry[9] ? `${uEntry[9]} (CONTROL)` : `CONTROL-${hex}`;
          } else if (rawName.startsWith('<') && rawName.endsWith('>')) {
            name = this.getUnicodeCharName(cp, block);
          } else {
            name = rawName;
          }

          const catCode = uEntry[1];
          if (catCode) {
            category = {
              code: catCode,
              name: this.categoryDescriptions[catCode] || catCode
            };
          }

          combiningClassValue = uEntry[2] || '0';
          combiningClassName = this.cccDescriptions[combiningClassValue] || combiningClassValue;

          bidiClassCode = uEntry[3] || 'L';
          bidiClassName = this.bidiDescriptions[bidiClassCode] || bidiClassCode;

          decomposition = uEntry[4] || '';
          numericValue = uEntry[7] || uEntry[6] || uEntry[5] || '';
          bidiMirrored = (uEntry[8] === 'Y');
          oldName = uEntry[9] || '';
          upperMapping = uEntry[11] ? 'U+' + uEntry[11] : '';
          lowerMapping = uEntry[12] ? 'U+' + uEntry[12] : '';
          titleMapping = uEntry[13] ? 'U+' + uEntry[13] : '';
        } else {
          name = this.getUnicodeCharName(cp, block);
          category = this.getUnicodeCategory(cp);
        }

        if (!category) category = this.getUnicodeCategory(cp);
        const script = this.getUnicodeScript(cp);
        const age = this.getUnicodeAge(cp);
        const isNewIn18 = (age === '18.0');
        const eastAsianWidth = this.getEastAsianWidth(cp);
        const lineBreak = this.getLineBreak(cp);
        const indic = this.getIndicCategories(cp);
        const arabic = this.getArabicShaping(cp);
        const mirroredCp = this.getBidiMirroring(cp);
        const formalAliases = this.getNameAliases(cp);
        let mirroredChar = '';
        if (mirroredCp) {
          try { mirroredChar = String.fromCodePoint(mirroredCp); } catch (e) { }
        }

        // Format decomposition nicely
        let decompFormatted = '';
        if (decomposition) {
          decompFormatted = decomposition.split(' ').map(token => {
            if (token.startsWith('<')) return token;
            if (/^[0-9A-Fa-f]{4,6}$/.test(token)) {
              const dCp = parseInt(token, 16);
              let dCh = '';
              try { dCh = String.fromCodePoint(dCp); } catch (e) { }
              return `U+${token.toUpperCase()}${dCh ? ` (${dCh})` : ''}`;
            }
            return token;
          }).join(' ');
        }

        // Format case mappings
        const mappings = [];
        if (upperMapping) {
          const uCp = parseInt(upperMapping.replace('U+', ''), 16);
          let uCh = '';
          try { uCh = String.fromCodePoint(uCp); } catch (e) { }
          mappings.push(`upper: ${upperMapping}${uCh ? ` (${uCh})` : ''}`);
        }
        if (lowerMapping) {
          const lCp = parseInt(lowerMapping.replace('U+', ''), 16);
          let lCh = '';
          try { lCh = String.fromCodePoint(lCp); } catch (e) { }
          mappings.push(`lower: ${lowerMapping}${lCh ? ` (${lCh})` : ''}`);
        }
        if (titleMapping && titleMapping !== upperMapping) {
          const tCp = parseInt(titleMapping.replace('U+', ''), 16);
          let tCh = '';
          try { tCh = String.fromCodePoint(tCp); } catch (e) { }
          mappings.push(`title: ${titleMapping}${tCh ? ` (${tCh})` : ''}`);
        }
        const mappingsStr = mappings.join(', ');

        let utf8Bytes = [];
        let utf8Hex = '';
        try {
          const encoder = new TextEncoder();
          utf8Bytes = Array.from(encoder.encode(char));
          utf8Hex = utf8Bytes.map(b => b.toString(16).toUpperCase().padStart(2, '0')).join(' ');
        } catch (e) { }

        let utf16Hex = '';
        if (cp <= 0xFFFF) {
          utf16Hex = hex;
        } else {
          const h = ((cp - 0x10000) >> 10) + 0xD800;
          const l = ((cp - 0x10000) & 0x3FF) + 0xDC00;
          utf16Hex = h.toString(16).toUpperCase() + ' ' + l.toString(16).toUpperCase();
        }

        const htmlDec = `&#${cp};`;
        const htmlHex = `&#x${hex};`;
        const htmlNamed = this.namedEntities[cp] ? `&${this.namedEntities[cp]};` : null;

        const escapeJs = cp > 0xFFFF ? ('\\u{' + hex + '}') : ('\\u' + hex);
        const escapeC = cp <= 0xFF ? ('\\x' + hex.slice(-2)) : (cp > 0xFFFF ? ('\\U000' + hex) : ('\\u' + hex));

        let nfc = '', nfd = '', nfkc = '', nfkd = '';
        try {
          nfc = char.normalize('NFC');
          nfd = char.normalize('NFD');
          nfkc = char.normalize('NFKC');
          nfkd = char.normalize('NFKD');
        } catch (e) { }

        const isControl = (cp >= 0x00 && cp <= 0x1F) || (cp >= 0x7F && cp <= 0x9F);
        const controlNames = {
          0: 'NUL', 1: 'SOH', 2: 'STX', 3: 'ETX', 4: 'EOT', 5: 'ENQ', 6: 'ACK', 7: 'BEL',
          8: 'BS', 9: 'HT', 10: 'LF', 11: 'VT', 12: 'FF', 13: 'CR', 14: 'SO', 15: 'SI',
          16: 'DLE', 17: 'DC1', 18: 'DC2', 19: 'DC3', 20: 'DC4', 21: 'NAK', 22: 'SYN', 23: 'ETB',
          24: 'CAN', 25: 'EM', 26: 'SUB', 27: 'ESC', 28: 'FS', 29: 'GS', 30: 'RS', 31: 'US',
          32: 'SP', 127: 'DEL'
        };
        const controlLabel = controlNames[cp] || null;

        return {
          cp,
          hex,
          formattedHex,
          dec: cp,
          char,
          name,
          block,
          plane,
          category,
          script,
          bidiClass: { code: bidiClassCode, name: bidiClassName },
          combiningClass: { value: combiningClassValue, name: combiningClassName },
          decomposition: decompFormatted,
          rawDecomposition: decomposition,
          numericValue,
          bidiMirrored,
          oldName,
          caseMappings: {
            upper: upperMapping,
            lower: lowerMapping,
            title: titleMapping,
            formatted: mappingsStr
          },
          utf8Hex,
          utf8Bytes,
          utf16Hex,
          htmlDec,
          htmlHex,
          htmlNamed,
          escapeJs,
          escapeC,
          nfc,
          nfd,
          nfkc,
          nfkd,
          isControl,
          controlLabel,
          isAssigned: category.code !== 'Cn' && category.code !== 'Cs',
          script,
          age,
          isNewIn18,
          eastAsianWidth,
          lineBreak,
          indic,
          arabic,
          mirroredCp,
          mirroredChar,
          formalAliases
        };
      },

      searchUnicode(query, limit = 40) {
        if (!query || typeof query !== 'string') return [];
        query = query.trim();
        const results = [];

        // Check if query is hex code point (e.g. U+03C0, 0x03C0, or hex digits)
        const hexMatch = query.match(/^(?:u\+|0x)?([0-9a-f]{1,6})$/i);
        if (hexMatch) {
          const cp = parseInt(hexMatch[1], 16);
          if (cp >= 0 && cp <= 0x10FFFF) {
            results.push(this.getUnicodeCharInfo(cp));
          }
        }

        // Check if query is decimal integer
        const decMatch = query.match(/^#?(\d{1,7})$/);
        if (decMatch) {
          const cp = parseInt(decMatch[1], 10);
          if (cp >= 0 && cp <= 0x10FFFF && !results.some(r => r.cp === cp)) {
            results.push(this.getUnicodeCharInfo(cp));
          }
        }

        const qUpper = query.toUpperCase();

        // Search full UnicodeData database if loaded
        if (this.unicodeDatabase && this.unicodeDatabase.size > 0) {
          for (const [cp, entry] of this.unicodeDatabase.entries()) {
            if (results.length >= limit) break;
            if (results.some(r => r.cp === cp)) continue;
            const nm = entry[0];
            const old = entry[9];
            if ((nm && nm.includes(qUpper)) || (old && old.includes(qUpper))) {
              results.push(this.getUnicodeCharInfo(cp));
            }
          }
        }

        // Search in charNames and common dictionary
        for (const [cpStr, name] of Object.entries(this.charNames)) {
          if (results.length >= limit) break;
          const cp = parseInt(cpStr, 10);
          if (results.some(r => r.cp === cp)) continue;
          if (name.includes(qUpper)) {
            results.push(this.getUnicodeCharInfo(cp));
          }
        }

        // Search named entities
        for (const [cpStr, ent] of Object.entries(this.namedEntities)) {
          if (results.length >= limit) break;
          const cp = parseInt(cpStr, 10);
          if (results.some(r => r.cp === cp)) continue;
          if (ent.toUpperCase().includes(qUpper)) {
            results.push(this.getUnicodeCharInfo(cp));
          }
        }

        // Search Egyptian Gardiner codes (e.g. A001, G043, etc.)
        if (this.egyptianGardinerCodes) {
          for (let i = 0; i < this.egyptianGardinerCodes.length; i++) {
            if (results.length >= limit) break;
            const code = this.egyptianGardinerCodes[i];
            if (code && (code.toUpperCase() === qUpper || qUpper === `EGYPTIAN HIEROGLYPH ${code.toUpperCase()}`)) {
              const cp = 0x13000 + i;
              if (!results.some(r => r.cp === cp)) {
                results.push(this.getUnicodeCharInfo(cp));
              }
            }
          }
        }

        // Search Unihan cache if loaded (matches pinyin, cantonese, or definition)
        if (this.unihanBmpCache && qUpper.length >= 2) {
          const qLow = query.toLowerCase();
          for (const [cpStr, han] of Object.entries(this.unihanBmpCache)) {
            if (results.length >= limit) break;
            const cp = parseInt(cpStr, 10);
            if (results.some(r => r.cp === cp)) continue;
            if ((han.m && han.m.toLowerCase() === qLow) || (han.c && han.c.toLowerCase() === qLow) || (han.d && han.d.toLowerCase().includes(qLow))) {
              results.push(this.getUnicodeCharInfo(cp));
            }
          }
        }

        // Search block names
        for (let i = 0; i < this.blocks.length; i++) {
          if (results.length >= limit) break;
          const b = this.blocks[i];
          if (b.name.toUpperCase().includes(qUpper)) {
            for (let cp = b.start; cp <= Math.min(b.end, b.start + 15); cp++) {
              if (results.length >= limit) break;
              if (!results.some(r => r.cp === cp)) {
                results.push(this.getUnicodeCharInfo(cp));
              }
            }
          }
        }

        // Check if query is single or short literal pasted character(s)
        if (query.length <= 2 || [...query].some(c => c.codePointAt(0) > 127)) {
          for (const ch of query) {
            const cp = ch.codePointAt(0);
            if (cp !== undefined && !results.some(r => r.cp === cp)) {
              results.push(this.getUnicodeCharInfo(cp));
            }
          }
        }

        return results;
      }
    },

    toolsCatalog: [
      { id: "count", name: "count characters words sentences lines", category: "basic tools", desc: "analyze character, word, sentence, line and byte statistics with word frequency.", cli: "count [-c|-w|-s|-l|--freq] [file/text]" },
      { id: "replace", name: "find and replace", category: "basic tools", desc: "find and replace text using literal strings or regular expressions.", cli: "replace [-i|-g|-r] <search> <replace> [file/text]" },
      { id: "case", name: "letter case converter", category: "basic tools", desc: "convert text to uppercase, lowercase, titlecase, sentence case, random, camelCase, snake_case, etc.", cli: "case <upper|lower|title|sentence|random|camel|snake|kebab> [file/text]" },
      { id: "unaccent", name: "remove letter accents", category: "basic tools", desc: "strip diacritics and convert accented characters to their basic latin equivalents.", cli: "unaccent [file/text]" },
      { id: "trim", name: "remove unwanted spaces", category: "basic tools", desc: "trim leading/trailing whitespaces, collapse duplicate spaces, or remove all spaces.", cli: "trim [--all|--trim|--collapse] [file/text]" },
      { id: "prefix", name: "add prefix and/or suffix into each line", category: "line tools", desc: "insert custom prefix or suffix strings to every line.", cli: "prefix <prefix> [file/text] or suffix <suffix> [file/text]" },
      { id: "wrap", name: "add or remove line breaks", category: "line tools", desc: "remove line breaks, add breaks before/after occurrences, or wrap text at N characters.", cli: "wrap [--remove|--width N|--word] [file/text]" },
      { id: "join", name: "join lines", category: "line tools", desc: "join multiple lines with a delimiter or merge multi-column lists side-by-side.", cli: "join [-d delim] [file/text]" },
      { id: "uniq", name: "remove duplicate lines", category: "line tools", desc: "deduplicate lines with optional case sensitivity and empty line handling.", cli: "uniq [-i|-e] [file/text]" },
      { id: "compact", name: "remove empty lines", category: "line tools", desc: "remove blank and whitespace-only lines from text.", cli: "compact [file/text]" },
      { id: "filter", name: "remove lines containing", category: "line tools", desc: "filter lines matching or not matching patterns/regex with AND/OR conditions.", cli: "filter [-v] [-i] [-E] <pattern> [file/text]" },
      { id: "sort", name: "sort lines", category: "line tools", desc: "sort lines alphabetically, naturally (numeric), by length, randomly, or by delimited column.", cli: "sort [-n|-r|-l|-R|-i|-k N -d delim] [file/text]" },
      { id: "seq", name: "generate list of numbers", category: "numeration", desc: "generate sequential numbers with custom step, zero-padding, prefix, suffix, and delimiter.", cli: "seq <start> <end> [step] [--pad] [-p prefix] [-s suffix]" },
      { id: "nl", name: "number each line", category: "numeration", desc: "add line numbers to the left or right with custom padding, prefix, and suffix.", cli: "nl [-w width] [-p prefix] [-s suffix] [-r] [file/text]" },
      { id: "binary", name: "binary code converter", category: "obfuscation", desc: "convert standard text to 8-bit binary representation and binary back to text.", cli: "binary [-e|-d] [file/text]" },
      { id: "disemvowel", name: "disemvowel & revowel", category: "obfuscation", desc: "remove vowels or custom letters from text, or reconstruct words from a dictionary.", cli: "disemvowel [-v vowels] [file/text]" },
      { id: "encrypt", name: "encrypt / decrypt (AES-GCM)", category: "obfuscation", desc: "password encryption with AES-GCM and legacy TEA decoding.", cli: "encrypt -p <password> [text] / decrypt -p <password> [ciphertext]" },
      { id: "rev", name: "reverse flip upsidedown", category: "obfuscation", desc: "reverse full text, reverse words, reverse letters within words, flip mirror, or flip upside down.", cli: "rev [--words|--letters|--flip|--upsidedown] [file/text]" },
      { id: "rot13", name: "ROT13 caesar cipher", category: "obfuscation", desc: "apply rot13 or arbitrary shift caesar cipher to text.", cli: "rot13 [-n shift] [file/text]" },
      { id: "scramble", name: "scramble / descramble words", category: "obfuscation", desc: "scramble internal letters of each word or descramble using english dictionary.", cli: "scramble [file/text] / descramble [file/text]" },
      { id: "decayfmt", name: "decayfmt", category: "obfuscation", desc: "ephemeral file format (.idcy/.tdcy) that corrupts itself every time it is opened, plus multi-iteration file corrupter.", cli: "decayfmt [--ui] [encode|open|corrupt] [-x instability] [-n iterations] [file/text]" },
      { id: "comb", name: "combination generator", category: "permutation", desc: "generate mathematical combinations of objects of size K with or without repetition.", cli: "comb -k <size> [--repeat] [-d delim] [items...]" },
      { id: "perm", name: "permutation generator", category: "permutation", desc: "generate all mathematical permutations of input items.", cli: "perm [-d delim] [items...]" },
      { id: "rng", name: "random number generator", category: "randomization", desc: "generate n random integers in a specified min-max range with padding and custom delimiters.", cli: "rng [-n count] [-min low] [-max high] [--pad]" },
      { id: "randstr", name: "random string generator", category: "randomization", desc: "generate n random strings of length L from custom character sets.", cli: "randstr [-n count] [-l length] [-c charset]" },
      { id: "shuffle", name: "string randomizer", category: "randomization", desc: "randomly shuffle characters or delimited words/items.", cli: "shuffle [-d delim] [file/text]" },
      { id: "cut", name: "extract delimited column", category: "miscellaneous", desc: "extract nth column from delimited lines (csv, tsv, custom separator).", cli: "cut -d <delim> -f <col_number> [file/text]" },
      { id: "unicode", name: "unicode inspector", category: "miscellaneous", desc: "convert text to HTML decimal, HTML hex, UTF-16, C-source escape or codepoints.", cli: "unicode [-f html_dec|html_hex|utf16_hex|c_source|codepoint] [file/text]" },
      { id: "diff", name: "text difference checker (diff)", category: "developer & data", desc: "compare two texts, code snippets, or files line-by-line or word-by-word with unified diff output.", cli: "diff [-w|-i|-W|--word|--char] <file1/text1> <file2/text2>" },
      { id: "mapdiff", name: "json map difference checker", category: "developer & data", desc: "compare two JSON objects or key-value maps to find missing, extra, and mismatched keys/values.", cli: "mapdiff <file1/json1> <file2/json2>" },
      { id: "unicodemap", name: "unicode character map (unimap)", category: "linguistics & encoding", desc: "browse, search, and inspect the entire unicode character set with 16-col grid, unifont rendering, and property breakdown.", cli: "unicodemap [--ui] [codepoint/char...]" },
      { id: "bijoy", name: "bijoy (ANSI)", category: "linguistics & encoding", desc: "convert Bengali text between Bijoy (ANSI) encoding and standard Unicode (mjcdi engine).", cli: "bijoy [-a|-u] [file/text] or ansi2uni / uni2ansi" },
      { id: "longs", name: "long s (ſ)", category: "linguistics & encoding", desc: "insert historical long s (ſ) into English, French, German, Spanish, and Italian text based on classical orthographic rules.", cli: "longs [-l en|fr|de|es|it] [-x] [file/text...]" },
      { id: "url", name: "URL (percent-encoding)", category: "encoding & web", desc: "encode text into percent-encoded URL component (%xx format) or decode back.", cli: "urlencode [text] / urldecode [text]" },
      { id: "base64", name: "base64", category: "encoding & web", desc: "encode text into standard base64 string format or decode base64 strings.", cli: "base64 [-d] [file/text]" },
      { id: "iconv", name: "character encoding", category: "encoding & web", desc: "detect and convert character encodings across 40+ encodings including Windows-1252, Windows-1250-1258, ISO-8859 (1-16), CP437, DOS, Mac, KOI8, Shift_JIS, EUC-JP, CJK, etc.", cli: "iconv -t <to_enc> [-f <from_enc>] [--hex|--url|--base64] [file/text] / detect-encoding [file/text]" },
      { id: "zenkaku", name: "japanese zenkaku / hankaku & kana", category: "encoding & web", desc: "convert full-width (zenkaku) / half-width (hankaku) and Hiragana / Katakana.", cli: "zenkaku [text] / hankaku [text] / kana <hiragana|katakana|hankana|zenkana> [text]" },
      { id: "punycode", name: "punycode & IDN", category: "encoding & web", desc: "encode or decode unicode domain names and strings to ASCII punycode (RFC 3492/5891) and back.", cli: "punycode <encode|decode|to-ascii|to-unicode> [file/text] / idn <encode|decode> [domain]" },
      { id: "qrcode", name: "2d matrix", category: "encoding & web", desc: "generate 2D matrix codes (QR code, Micro QR, rMQR, data matrix, aztec code, maxicode, dotcode, han xin, royal mail 2d mailmark) with ASCII art, SVG, and PNG canvas.", cli: "qrcode [-t qr|microqr|rmqr|datamatrix|aztec|maxicode|dotcode|hanxin|mailmark] [-f ascii|svg|png] [file/text]" },
      { id: "barcode", name: "1d barcode generator", category: "encoding & web", desc: "generate 1D linear barcodes (Code 128, EAN-13, EAN-8, UPC-A, UPC-E, Code 39, ITF-14, MSI Plessey, Pharmacode, Codabar, USPS Postnet/Planet/IMb, Royal Mail 4-State) with SVG/canvas preview.", cli: "barcode [-f format] [file/text]" },
      { id: "invoice", name: "invoice & receipt generator", category: "document & commerce", desc: "client-side vector invoice & receipt generator with stripe-modern, thermal pos, minimal classic, and vintage bengali ledger templates, arbitrary precision financial math, vector printing, and barcode integration.", cli: "invoice [--ui] [receipt|modern|thermal|classic|vintage] [doc_number]" },
      { id: "prescription", name: "medical prescription & clinical pad", category: "document & commerce", desc: "client-side medical prescription and clinical pad generator with Ibn Sina Hospital clinical standard, mixed English/Bengali Purno typography, dosage matrix helpers, and vector A4 PDF export.", cli: "prescription [--ui] [ibn-sina|minimal|sample|new] / rx / pad" }
    ]
  };

  if (typeof require === 'function' && typeof process !== 'undefined' && process.versions && process.versions.node) {
    try {
      const fs = require('fs');
      const path = require('path');
      const baseDir = path.resolve(process.cwd(), 'files/unicode-data');
      const cpFile = path.join(baseDir, 'core-props.json');
      if (fs.existsSync(cpFile) && TextEngine.unicodemap && !TextEngine.unicodemap.corePropsLoaded) {
        TextEngine.unicodemap.coreProps = JSON.parse(fs.readFileSync(cpFile, 'utf8'));
        TextEngine.unicodemap.corePropsLoaded = true;
      }
      const rsFile = path.join(baseDir, 'rsindex.json');
      if (fs.existsSync(rsFile) && TextEngine.unicodemap && !TextEngine.unicodemap.rsIndexCache) {
        TextEngine.unicodemap.rsIndexCache = JSON.parse(fs.readFileSync(rsFile, 'utf8'));
      }
      const hanFile = path.join(baseDir, 'unihan-bmp.json');
      if (fs.existsSync(hanFile) && TextEngine.unicodemap && !TextEngine.unicodemap.unihanBmpCache) {
        TextEngine.unicodemap.unihanBmpCache = JSON.parse(fs.readFileSync(hanFile, 'utf8'));
      }
            const kmFile = path.join(baseDir, 'unikemet.json');
      if (fs.existsSync(kmFile) && TextEngine.unicodemap && !TextEngine.unicodemap.unikemetCache) {
        TextEngine.unicodemap.unikemetCache = JSON.parse(fs.readFileSync(kmFile, 'utf8'));
      }
    } catch (e) {}
  }

  if (TextEngine.unicodemap && typeof TextEngine.unicodemap.loadUnicodeData === 'function') {
    TextEngine.unicodemap.loadUnicodeData();
  }

  return TextEngine;
});

