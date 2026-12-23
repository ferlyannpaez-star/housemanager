/* Montalban Home Manager — short names, descriptions, training and steps for the Task Library (23 Dec 2026).
   Written from the household's handbook (sections in each task's reference). Only starting text: everything can be edited in the Task Library.
   Key = the task's long name in seed.js. Skills: extra skills besides the task's own lead area (ids from the Training matrix).
   steps: null = the task already has its steps in seed.js (INSTRUCTIONS). */
(function (root) {
  'use strict';
  const D = (short, desc, skills, training, steps) => ({ short, desc, skills: skills ? skills.split(' ') : [], training, steps });
  const DETAILS = {
    // ---------- Cooking ----------
    'Early prep + cook breakfast (per menu)': D('Cook breakfast', 'Prepare and cook the breakfast on the menu so it is ready by 7:00 AM.', '', 'Recipe reading; stove and gas safety; food safety', [
      'Check the menu and the recipe; wash hands.', 'Take out and prepare the ingredients.', 'Cook in stainless steel cookware only; never leave the stove.', 'Keep the food covered until serving. Wipe the stove and counter.']),
    "Cook children's packed lunch (per menu)": D('Cook packed lunch', "Cook the dish on the menu for the children's school lunch.", '', 'Recipe reading; stove and gas safety; food safety', [
      'Check the menu and how many children have school.', 'Wash hands; cook the dish fully.', 'Let it cool a little before packing so the box does not sweat.', 'Cover it until it is packed.']),
    "Pack children's lunch boxes + snacks + drinks": D('Pack lunch boxes', "Pack each child's lunch, snacks and drink, ready before they leave for school.", 'childsafety', "Food safety; each child's allergies and food limits", [
      'Check that the boxes and water bottles are clean, dry and have no smell.', 'Pack the lunch, a snack and utensils for each child.', 'Fill the water bottles and close them well.', "Put each box in the right child's bag."]),
    'Cook lunch (per menu)': D('Cook lunch', 'Cook the lunch on the menu, ready to serve at 12:00 noon.', '', 'Recipe reading; stove and gas safety; food safety', [
      'Check the menu and the recipe; wash hands.', 'Prepare the ingredients; start the rice.', 'Cook in stainless steel cookware only; never leave the stove.', 'Taste, cover and serve on time. Wipe the stove and counter.']),
    'Cook dinner (per menu)': D('Cook dinner', 'Cook the dinner on the menu, ready to serve at 6:00 PM.', '', 'Recipe reading; stove and gas safety; food safety', [
      'Check the menu and the recipe; wash hands.', 'Prepare the ingredients; start the rice.', 'Cook in stainless steel cookware only; never leave the stove.', 'Taste, cover and serve on time. Wipe the stove and counter.']),
    // ---------- Kitchen ----------
    'Serve breakfast + breakfast clean-up': D('Serve breakfast, clean up', 'Set the table and serve breakfast, then wash up and leave the kitchen clean.', '', 'Food serving; kitchen hygiene', [
      'Wash hands; set the table and serve the food.', 'Clear the table; store leftovers in covered containers in the fridge.', 'Wash the dishes and utensils and let them air-dry. No wet dishes in the cupboards.', 'Clean the sink, stovetop, counters and dining table; wipe spills on the floor.']),
    'Lunch clean-up (dishes air-dried, counters, table)': D('Lunch clean-up', 'Wash up after lunch and leave the sink, counters and table clean and dry.', '', 'Kitchen hygiene; which rag is for what', [
      'Store leftovers in covered containers in the fridge.', 'Wash the dishes and cooking utensils; air-dry them.', 'Clean the sink, stovetop, counters and dining table.', 'Wipe spills on the floor.']),
    'Dinner clean-up': D('Dinner clean-up', 'Wash up after dinner and leave the kitchen clean and dry for the night.', '', 'Kitchen hygiene; which rag is for what', [
      'Clear the table; scrape food scraps into the food waste container.', 'Wash the dishes and cooking utensils; air-dry them.', 'Clean the sink, stovetop, counters and dining table.', 'Wipe the floor; leave no food out.']),
    'Microwave nightly cleaning': D('Clean microwave', 'Clean the microwave inside and out after its last use of the day.', '', 'How to take out and return the turntable', [
      'Unplug it if the employer requires it.', 'Wash the glass plate and roller ring with dish soap; rinse and dry.', 'Wipe the inside walls, ceiling, floor, door and rubber seals with a soft cloth and mild soapy water.', 'Wipe the buttons and handle with a damp cloth; dry everything.', 'Return the roller ring and plate.']),
    'Food waste to compost; wash container; new liner': D('Food waste to compost', 'Empty the food waste container into the compost area every night and get it ready for tomorrow.', '', 'What goes to compost and what does not', [
      'Tie the biodegradable bag and carry it to the compost area.', 'Empty it exactly where the employer has shown.', 'Rinse or wash the container.', 'Put in a new biodegradable liner. Wash hands with soap.']),
    'Leftovers stored, labeled; kitchen left dry': D('Store leftovers', 'Put all leftovers away safely and leave the kitchen dry for the night.', '', 'Food safety', [
      'Put leftovers in clean, covered containers.', 'Label them with the date and place them in the fridge.', 'Check for spoiled food; if in doubt, ask the employer.', 'Dry the sink and counters.']),
    'Pantry check (low stock, expiry)': D('Check pantry', 'Check the pantry for items that are running low or about to expire, and report them.', '', 'How to read expiry dates', [
      'Go shelf by shelf and look at the expiry dates.', 'Move items that expire soon to the front.', 'List what is running low.', 'Give the list to the employer; set expired items aside and report them.']),
    'Disinfect water bottles': D('Disinfect water bottles', 'Wash and disinfect all water bottles so they are safe to drink from.', 'chemical', 'The disinfectant and amount the employer approved', [
      'Take the bottles apart (cap, straw, seal).', 'Wash with dish soap and a bottle brush; rinse.', 'Disinfect as instructed; rinse well.', 'Air-dry fully before covering or storing. Smell-check each one.']),
    'Fridge defrost, declutter, wipe, door seals': D('Clean fridge', 'Defrost, sort and clean the fridge inside, including the shelves and door seals.', '', 'Food safety; how to defrost this fridge', [
      'Move the food to a cooler or covered containers; set spoiled or expired food aside.', 'Turn off and defrost as the employer has shown. Never chip ice with a knife.', 'Wash the shelves and drawers; wipe the inside and the door seals; dry.', 'Turn it back on and return the food, oldest in front.', 'Wipe up any water on the floor.']),
    'Kitchen light deep clean (cabinet doors, backsplash, appliance fronts)': D('Kitchen deep clean', 'Clean the parts of the kitchen the daily clean-up misses: cabinet doors, backsplash and appliance fronts.', 'chemical', 'Approved degreaser and which rag is for what', [
      'Wipe the cabinet doors and handles.', 'Clean the grease off the backsplash.', 'Wipe the fridge, oven and microwave fronts.', 'Rinse with a clean damp cloth and dry.']),
    'Pantry deep clean + reorganize': D('Pantry deep clean', 'Empty, wipe and arrange the pantry so everything is clean and easy to find.', '', 'How the employer wants the pantry arranged', [
      'Take the items out one shelf at a time.', 'Wipe the shelf and let it dry.', 'Check expiry dates; set expired items aside for the employer.', 'Put items back by type, the earliest to expire in front.', 'Report signs of pests.']),
    'Range hood filter cleaning': D('Clean range hood filter', 'Take out the range hood filter and wash off the grease.', 'chemical', 'How to remove and return the filter', [
      'Switch off the hood; let the stove cool.', 'Remove the filter and soak it in hot water with dish soap or approved degreaser.', 'Brush gently, rinse and dry fully.', 'Wipe the hood; put the filter back.']),
    'Small appliances (rice cooker, kettle, toaster)': D('Clean small appliances', 'Clean the rice cooker, kettle, toaster and other small appliances.', '', 'Appliance and electrical safety', [
      'Unplug each one and let it cool.', 'Wash the removable parts; wipe the body with a damp cloth. Never put the body in water.', 'Empty the toaster crumb tray; clean the inside of the kettle as instructed.', 'Dry fully before plugging in. Report damaged cords.']),
    // ---------- Floors & Outdoor ----------
    'Sweep front & back parking, main door, roadside': D('Sweep outside', 'Sweep the front and back parking, the main door area and the roadside.', '', 'Watching for vehicles near the road', [
      'Pick up trash and put it in the outdoor non-food bin.', 'Sweep the front parking, back parking and main door area.', 'Sweep the roadside in front of the house; watch for vehicles.', 'Collect the dirt; do not push it into the canal.']),
    'Sweep lanai / outdoor sitting areas': D('Sweep lanai', 'Sweep the lanai and the outdoor sitting areas and set the furniture in order.', '', '', [
      'Pick up trash, cups and toys.', 'Sweep under the chairs and tables.', 'Wipe the table if dirty.', 'Return the furniture to its place.']),
    'Sweep 1st floor, 2nd floor, roof deck': D('Sweep floors', 'Sweep the first floor, second floor and roof deck.', '', 'Safe work on stairs', [
      'Pick up items from the floor.', 'Start upstairs and work down; include the stairs, corners and under furniture.', 'Collect the dirt in a dustpan and throw it in the bin.', 'Keep the walkways clear.']),
    'Mop main indoor floors (children not in area)': D('Mop floors', 'Mop the main indoor floors. Do this only when no children are in the area.', 'childsafety chemical', 'Floor cleaner and amount; wet floor safety', null),
    'Utility area & canal daily clean': D('Clean utility & canal', 'Keep the utility area and canal clean so they do not clog, smell or bring pests.', '', 'What must not go down the drain', [
      'Pick up trash and solid bits by hand with gloves; never push them into the drain.', 'Rinse and brush the floor and the canal.', 'Check that water flows freely.', 'Report blockage, bad smell or damage at once. Wash hands with soap.']),
    'Indoor dusting (furniture, shelves, décor)': D('Dust indoors', 'Dust the furniture, shelves and décor. Do this when no children are in the area.', 'childsafety', 'Handling fragile items and electronics', [
      'Check that no children are in the area.', 'Start high and work down.', 'Lift items, wipe under them with a dust rag and return them to the same place.', 'Be careful with electronics and fragile items; report any damage.']),
    'Vacuum sofas and upholstery': D('Vacuum sofas', 'Vacuum the sofas and other upholstered furniture.', '', 'How to use the vacuum cleaner', [
      'Remove the cushions; check for small items.', 'Vacuum the seats, back, arms and gaps.', 'Vacuum both sides of the cushions and put them back.', 'Empty the vacuum; store it unplugged.']),
    'Clean glass: reachable outside windows, interior glass, mirrors': D('Clean windows & mirrors', 'Clean the outside windows you can reach, the glass doors and panels, and the mirrors.', '', 'Step stool safety; streak-free wiping', [
      'Dust the glass and frame first.', 'Spray the cleaner on the cloth or glass; wipe from top to bottom.', 'Dry with a clean cloth so there are no streaks.', 'Use a stable step stool or long-handled tool; never lean out of a window.']),
    'Disinfect door handles, light switches, remotes': D('Disinfect touch points', 'Disinfect the things everyone touches: door handles, light switches and remote controls.', 'chemical', 'Approved disinfectant; care of electronics', [
      'Spray the disinfectant on the cloth, not on the switch or remote.', 'Wipe the door handles, light switches and remotes in every room.', 'Let them air-dry.', 'Put the remotes back in their place.']),
    'Deep clean outside service areas (lanai, utility, canal, main door, shoe area)': D('Deep clean outside areas', 'Wash the lanai, utility area, canal, main door and shoe area with soap and water. Two people do this.', 'chemical', 'Drain and canal cleaning; wet floor safety', [
      'Move the items out; pick up garbage and food bits.', 'Remove cobwebs from corners, ceilings and fixtures.', 'Wash the floors and walls with soap and water.', 'Clean the hoses, faucets, containers and bins; remove mold and grime.', 'Check the drains and canal for blockage.', 'Rinse, dry as much as possible and return the items neatly.']),
    'Window tracks and frames (reachable)': D('Clean window tracks', 'Clean the dirt out of the window tracks and wipe the frames you can reach.', '', 'Step stool safety', [
      'Vacuum or brush out the loose dirt.', 'Scrub the tracks with a small brush and soapy water.', 'Wipe the tracks and frames clean and dry.', 'Check that the windows slide and lock.']),
    'Floor wax: all floors and stairs (announce "slippery")': D('Wax floors & stairs', 'Wax all floors and stairs. Warn everyone first: the floors will be slippery. Two people do this.', 'childsafety chemical', 'How to apply floor wax; ventilation and slip safety', null),
    'Walls & vertical surfaces check and clean': D('Clean walls', 'Check the walls for dust, stains, fingerprints and cobwebs, and clean them gently.', 'chemical', 'Cleaners that are safe for paint and wallpaper', [
      'Check near the light switches, hallways, stairs, play areas, kitchen, dining and bathrooms.', 'Remove dust and cobwebs first.', 'Test the cleaner on a small hidden spot.', 'Wipe stains gently; do not scrub the paint or wallpaper.', 'Dry the wall.']),
    'Baseboards, corners, behind furniture': D('Clean behind furniture', 'Clean the baseboards, corners and the floor behind furniture. Two people move the furniture.', '', 'Lifting furniture safely', [
      'Take breakable items off the furniture.', 'Move the furniture together; lift, do not drag.', 'Sweep or vacuum, then wipe the baseboards and corners.', 'Return the furniture to the same place.']),
    'Deep vacuum sofas and chairs': D('Deep vacuum sofas', 'Vacuum the sofas and chairs thoroughly, including the gaps and underneath.', '', 'Vacuum attachments', [
      'Remove all cushions and covers that come off.', 'Use the narrow tool in the gaps and seams.', 'Vacuum the back and underneath.', 'Spot-clean stains as instructed; put everything back when dry.']),
    'Wash & disinfect all main trash bins': D('Wash trash bins', 'Wash and disinfect all main trash bins, indoor and outdoor.', 'chemical', 'Gloves; safe use of disinfectant', [
      'Tie and take out the trash bags.', 'Wash the bins with soap and water outside; scrub the lids and rims.', 'Disinfect as the label says; rinse. Never mix chemicals.', 'Dry fully and put in new liners. Wash hands with soap.']),
    'Clean outdoor light fixtures (ladder)': D('Clean outdoor lights', 'Clean the outdoor light fixtures using a ladder. One person holds the ladder at all times.', '', 'Ladder safety; electrical safety', [
      'Switch off the lights and let the bulbs cool.', 'Set the ladder on level ground; the second person holds it.', 'Remove cobwebs and insects; wipe the covers with an almost dry cloth.', 'Return the covers and test the lights when dry.']),
    'Deep clean sofas/upholstery (or supervise service)': D('Deep clean sofas', 'Shampoo or steam clean the sofas, or watch over the cleaning service while they do it.', 'chemical', 'How to use the shampoo or steam cleaner', [
      'Ask the employer: clean it yourselves or a service?', 'Vacuum everything first.', 'Test the cleaner on a hidden spot.', 'Clean one section at a time; do not soak the foam.', 'Dry fully with a fan before anyone sits on it.', 'With a service: stay in the area and check the work before they leave.']),
    // ---------- Bathroom ----------
    'Quick clean all CRs (toilets, sinks, counters dry, shower, drain)': D('Quick clean CRs', 'Clean the toilets, sinks, counters, showers and drains in all CRs. Leave the counters dry.', 'chemical', 'No harsh chemicals or acids on ceramic counters and toilets', null),
    'Empty bathroom trash; spot-dry floors': D('Empty CR trash', 'Empty the trash in every bathroom and dry any wet spots on the floor.', '', 'Where bathroom trash goes', [
      'Tie the bag and take it to the outdoor non-food bin, not the compost.', 'Put in a new liner.', 'Dry the wet spots with the bathroom floor rag.', 'Wash hands with soap.']),
    "Maids' room & CR cleaning": D("Clean maids' room & CR", "Clean the maids' room and its bathroom.", 'chemical', '', [
      'Tidy, dust and sweep the room; mop the floor.', 'Clean the toilet, sink and shower with soap.', 'Clear the drain; empty the trash.', 'Dry the floor.']),
    'Deep descale tiles, grout, showerheads': D('Descale bathrooms', 'Remove the hard water stains from the bathroom tiles, grout and showerheads. Two people do this.', 'chemical', 'Descaler safety: gloves, open windows, never mix with bleach', [
      'Open the window or door; wear gloves and a mask.', 'Use only the descaler the employer approved. Never mix it with bleach or any other cleaner.', 'Keep it off the ceramic counters and toilets.', 'Apply to the tiles and grout; wait as the label says, then scrub.', 'Soak the showerheads as instructed; rinse until the holes are clear.', 'Rinse everything very well and dry.']),
    // ---------- Laundry ----------
    'Pre-soak regular clothes (OxyClean + borax)': D('Soak clothes', "Soak the regular clothes in OxyClean and borax tonight for tomorrow's wash.", 'chemical', 'Sorting clothes; measuring OxyClean and borax', null),
    'Wash regular clothes (4 tbsp soap, measured); hang; wipe machine': D('Wash clothes', 'Machine-wash the soaked clothes with 4 tablespoons of soap, hang them, and wipe the machine.', '', 'How to use and care for the washing machine', null),
    'Bring in dry clothes; fold and store (iron first if needed)': D('Fold & store clothes', 'Bring in the dry clothes, fold them, and put them away the same day.', '', "Folding as shown by the employer; where each person's clothes go", [
      'Bring in the clothes as soon as they are dry; never leave them out overnight.', 'Set aside what needs ironing.', 'Fold neatly and sort by person.', 'Store in the right cabinet. Put socks with no pair in their container.']),
    'Handwash delicates & school uniforms': D('Handwash uniforms', 'Handwash the school uniforms and delicate clothes. These never go in the washing machine.', '', 'Which clothes are handwash only', [
      'Take only the clothes in the handwash basket; separate whites and colors.', 'Soak in mild detergent as instructed.', 'Wash gently; do not scrub hard, twist or wring.', 'Rinse well; hang or lay flat to dry. If unsure, ask first.']),
    'Soak towels & bathroom textiles': D('Soak towels', 'Soak the towels and bathroom textiles overnight for tomorrow morning.', 'chemical', 'Measuring OxyClean and borax', [
      'Collect the used towels and bathroom textiles.', 'Dissolve the OxyClean and borax as instructed.', 'Soak overnight, covered and out of reach of children.', 'Hang clean towels in the bathrooms.']),
    'Wash towels': D('Wash towels', 'Wash the soaked towels and dry them completely.', '', 'How to use and care for the washing machine', [
      'Load the towels; do not overload.', 'Measure the soap; run the cycle.', 'Hang right away and dry fully. Damp towels smell and get mold.', 'Wipe the machine inside and out; fold and store the dry towels.']),
    'Strip beds, change linens, soak linens': D('Change bed linens', 'Take off the used bed linens, put on clean ones, and soak the used ones overnight.', 'chemical', 'Making a bed; measuring OxyClean and borax', [
      'Remove the sheets and pillowcases; check for items left in them.', 'Put on clean linens.', 'Check the mattress protector.', 'Soak the used linens overnight as instructed.']),
    'Wash bed linens': D('Wash bed linens', 'Wash the soaked sheets and pillowcases and dry them completely.', '', 'How to use and care for the washing machine', [
      'Load the linens; do not overload.', 'Measure the soap; run the cycle.', 'Hang right away and dry fully before folding.', 'Wipe the machine inside and out; store the linens as sets.']),
    'Ironing': D('Iron clothes', 'Iron the clothes that need it and hang or store them right away.', 'childsafety', 'Iron safety and heat settings', [
      'Read the clothing label; set the right heat.', 'Keep children away. Never leave a hot iron.', 'Iron uniforms first.', 'Hang on non-metal hangers or fold, and store.', 'Unplug the iron; let it cool before storing.']),
    'Handwash rags; dry fully': D('Wash rags', 'Handwash the used rags and dry them completely before using them again.', '', 'Which rag is for what', [
      'Separate floor rags from kitchen and surface rags.', 'Wash each group with soap; rinse well.', 'Hang to dry fully.', 'Fold and return them to their place; replace worn or smelly rags.']),
    'Special items (blankets, mattress protectors, heavy linen)': D('Wash blankets', 'Wash the blankets, mattress protectors and other heavy linen.', '', 'Load limits of the machine; what must be handwashed', [
      'Check whether each item is for the machine or for handwashing.', 'Wash one or two heavy items at a time.', 'Get help to lift and hang them.', 'Dry fully on both sides before storing.']),
    'Wash curtains and heavy linens': D('Wash curtains', 'Take down, wash, dry and put back the curtains and heavy linens. Two people do this.', '', 'Ladder safety; how to take down and hang the curtains', [
      'Do a few windows at a time.', 'Use a stable ladder; one person holds it.', 'Remove the hooks and keep them in a container.', 'Shake off the dust; wash as the label says.', 'Dry fully, iron if needed, and hang them back.']),
    // ---------- Toys ----------
    'Evening toy pick-up; remove unsafe/broken toys': D('Pick up toys', 'Return the toys to their boxes at the end of the day and take away anything broken or unsafe.', 'childsafety', 'Spotting choking hazards and unsafe toys', [
      'Pick up the toys from the floor and furniture.', 'Return them to their own boxes or shelves.', 'Take away sharp, broken or loose parts; keep them for the employer to check.', 'Leave the walkways clear.']),
    'Toy area tidy and sort sets (Lego, puzzles, board games)': D('Sort toy sets', 'Tidy the toy areas and keep each set complete: Lego, puzzles and board games.', '', 'Which box each set belongs to', [
      'Put only Lego in the Lego box.', 'Keep each puzzle and each board game complete in its own box.', 'Use a zipper bag if a set has no box.', 'Arrange the shelves so toys are easy to see and reach.']),
    'Wipe toy surfaces + spot disinfection; check sets complete': D('Wipe toys', 'Wipe and spot-disinfect the toys, and check that the sets are complete.', 'childsafety chemical', 'Cleaners that are safe for toys', [
      'Start with toys that go in the mouth and those used daily.', 'Wipe with the cleaner approved for toys; rinse toys that go in the mouth.', 'Dry them.', 'Look for missing pieces and return stray ones to their set.']),
    'Monthly toy deep clean, empty boxes/shelves, sort outgrown': D('Toy deep clean', 'Empty and clean all toy boxes and shelves, wash the toys, and set aside the outgrown ones. Two people do this.', 'childsafety chemical', 'Cleaners that are safe for toys', [
      'Empty the boxes and shelves; wipe the insides and dry.', 'Wash or wipe hard toys; rinse and dry.', 'Wash soft toys if allowed; dry completely.', 'Set aside broken and outgrown toys and tell the employer. Do not throw them away yourself.', 'Return the toys by type to the labeled bins.']),
    // ---------- Closet & Bedroom ----------
    'Prepare children for school (uniforms, bags, water bottles)': D('Get children ready', 'Help the children get ready for school: uniform, shoes, bag and water bottle.', 'childsafety', "Each child's uniform days and school things", [
      'Wake the children on time; help them wash and dress.', 'Check the uniform, socks and shoes.', 'Check the bag, homework, lunch box and water bottle.', 'Bring them to the driver by 7:00 AM.']),
    'Make beds': D('Make beds', 'Make all the beds and straighten the bedrooms.', '', 'Making a bed as shown by the employer', [
      'Air the bed; shake out the sheets and pillows.', 'Smooth the sheet; arrange the pillows and blanket.', 'Pick up clothes: used ones to the laundry, wear-again ones to their place.', 'Report stained or wet linens.']),
    'Pick up clutter in living areas & bedrooms; tidy cables': D('Pick up clutter', 'Pick up things left around the living areas and bedrooms, and tidy the cables.', '', 'Where things belong; privacy rules', [
      'Collect cups, plates, clothes, toys and rubbish.', 'Return each item to its proper place.', 'Tidy the chargers and cables; keep the walkways clear.', 'Do not open private drawers or bags.']),
    'Clean & polish school shoes': D('Polish school shoes', "Clean and polish the children's school shoes for the next school day.", '', 'Which polish is for which shoes', [
      'Brush off the dirt; wipe with a damp cloth and dry.', 'Apply a thin coat of polish in the right color.', 'Brush or buff until shiny.', 'Put the shoes in the shoe area.']),
    'Closet check; refold/reorganize': D('Tidy closets', 'Check the closets and refold or arrange clothes that are out of order.', '', 'Folding as shown by the employer', [
      'Check each closet and drawer that you are allowed to open.', 'Refold and stack messy clothes.', 'Hang only uniforms, dresses and shirts that cannot be folded; no metal hangers.', 'Take out wrinkled clothes for ironing.']),
    'Wipe cabinets, shelves, drawers, open storage': D('Wipe cabinets', 'Wipe the cabinets, shelves, drawers and open storage so they stay free of dust.', '', '', [
      'Move the items to one side.', 'Wipe with a clean damp rag, then a dry one.', 'Return the items neatly.', 'Report signs of mold or pests.']),
    'Wash rubber shoes; dry fully': D('Wash rubber shoes', 'Wash the rubber shoes and dry them completely before storing.', '', '', [
      'Remove the laces and insoles; brush off the dirt.', 'Scrub with mild soap and a soft brush; rinse.', 'Dry fully in an airy place.', 'Put back the laces and insoles; store.']),
    'Vacuum mattresses': D('Vacuum mattresses', 'Vacuum all mattresses to remove dust and dirt.', '', 'How to use the vacuum cleaner', [
      'Remove the bed linens.', 'Vacuum the top and sides slowly, including the seams.', 'Report stains or damage.', 'Let it air, then make the bed.']),
    'Rotate/flip mattresses': D('Turn mattresses', 'Turn or flip the mattresses so they wear evenly. Two people do this.', '', 'Lifting safely with a partner', [
      'Remove the linens; clear the space around the bed.', 'Lift together with bent knees.', 'Turn it head to foot; flip it only if it has two sides.', 'Make the bed.']),
    'Declutter wardrobes; outgrown clothes to box; report to employer': D('Sort outgrown clothes', 'Take out clothes that no longer fit or are worn out, box them, and tell the employer.', '', "Each child's current size; privacy rules", [
      "Go through one person's clothes at a time.", 'Set aside clothes that are too small, damaged or not used.', 'Put them in the assigned box; never give or throw them away yourself.', 'Tell the employer whose they are, the size and the reason.', 'Refold and arrange the rest.']),
    'Cabinet & drawer decluttering (one room/area at a time)': D('Declutter cabinets', 'Sort out the cabinets and drawers, one room at a time.', '', 'Which cabinets may be opened; privacy rules', [
      "Ask the employer which room to do and what may be opened.", 'Empty one cabinet or drawer; wipe it.', 'Set aside items that are broken, extra or not used.', 'Return the rest neatly.', 'Show the employer what was set aside before anything is removed.']),
    // ---------- Pets ----------
    'Feed fish (small pinch; scoop out uneaten food after 5 min)': D('Feed fish', 'Feed the fish a small pinch once a day and scoop out what they do not eat.', '', 'How much to feed', [
      'Give one small pinch of food.', 'After 5 minutes, scoop out the uneaten food.', 'Close the food; keep it out of reach of children.', 'Tell the employer if a fish looks sick or does not eat.']),
    'Feed turtles (pellets / greens as instructed)': D('Feed turtles', 'Give the turtles the amount on the feeding card and take out the leftovers.', '', 'How much to feed; washing hands (Salmonella)', null),
    'Tank check: filters running, heater / basking lamp, water level, top up treated water': D('Check tanks', 'Check that the filters, heater, basking lamp and water level of the tanks are right.', '', 'How to treat the water; electrical safety near water', [
      'Check that the filters are running.', 'Check that the heater and basking lamp are working.', 'Top up with treated water only if the level is low.', 'Dry your hands before touching plugs. Report anything not working at once.']),
    'Fish tank partial water change (about 25%) + wipe glass': D('Change fish water', 'Change about a quarter of the fish tank water and wipe the glass.', '', 'How to siphon and treat the water; electrical safety', null),
    'Turtle tank partial water change; scrub basking area': D('Change turtle water', 'Change part of the turtle tank water and scrub the basking area.', '', 'How to treat the water; washing hands (Salmonella)', null),
    'Rinse filter media in old tank water (fish and turtle tanks)': D('Rinse tank filters', 'Rinse the filter media of both tanks in old tank water, never in tap water.', '', 'How to open and close each filter', [
      'Take some tank water in each tank\'s own bucket.', 'Unplug the filter with dry hands and take out the media.', 'Squeeze and swish it in the old tank water. No tap water, no soap.', 'Put it back, plug in and check that the water flows.', 'Wash hands with soap.']),
    'Turtle tank full clean (turtles to holding tub; scrub tank, décor, filter)': D('Deep clean turtle tank', 'Move the turtles to the holding tub and clean the whole tank, décor and filter.', '', 'Handling turtles; washing hands (Salmonella)', null),
    // ---------- Driver ----------
    'School run: drop-off, waits at school, brings the children home': D('School run', 'Drive the children to school at 7:10 AM, stay at the school, and bring them home at about 6:00 PM.', 'driving childsafety', "Valid driver's license; child safety in vehicles", [
      'Check that all children, bags and lunch boxes are in the car.', 'Children sit in the back with seatbelts on and child locks set.', 'Wait until they are safely inside the school gate.', 'Stay at the school and keep your phone on.', 'Pick up the children; hand them over only to the parents or helpers.']),
    'Family/employer trips': D('Family trips', 'Drive the family or do errands when the employer asks.', 'driving childsafety', "Valid driver's license; child safety in vehicles", [
      'Confirm the place, the time and who is going.', 'Check the fuel and the route.', 'Seatbelts on for everyone; children in the back.', 'Keep the receipts and give them to the employer.', 'Remove trash from the car after the trip.']),
    'Vehicle daily check (tires, oil, water, lights, fuel)': D('Check vehicles', 'Check the tires, oil, water, lights and fuel before the first trip.', 'driving', 'Basic vehicle checks', [
      'Look at the tires for low air or damage.', 'Check the oil and water while the engine is cold.', 'Test the headlights, brake lights and signals.', 'Check the fuel.', 'Report warning lights, leaks or damage at once.']),
    'Wash & clean car(s) inside and out': D('Wash cars', 'Wash the outside and clean the inside of the cars.', '', 'Products that are safe for car paint and seats', [
      'Rinse off the loose dirt.', 'Wash from the top down with car shampoo; rinse and dry.', 'Vacuum the seats and floor; wipe the dashboard and windows.', 'Remove trash; return things left behind to their owner.']),
    'Clean motorcycle(s)': D('Clean motorcycles', 'Wash and dry the motorcycles.', '', 'Parts to keep dry and free of oil', [
      'Let the engine cool.', 'Wash with mild soap; keep strong water away from electrical parts.', 'Rinse and dry.', 'Keep oil and polish off the brakes, tires and seat.', 'Report loose parts or leaks.']),
    'Sweep back parking (car area)': D('Sweep back parking', 'Sweep the back parking where the cars are kept.', '', 'No special training', [
      'Pick up trash and put it in the outdoor non-food bin.', 'Sweep under and around the cars.', 'Check the floor for oil or water leaks and report them.', 'Keep the way in and out clear.']),
  };

  /** A short name for tasks without one: the long name without its brackets and extra parts. */
  function autoShort(name) {
    const s = String(name || '').replace(/\s*\([^)]*\)/g, '').split(/\s*[;:]\s+|\s+—\s+/)[0].trim();
    return s.length > 34 ? s.slice(0, 34).replace(/\s+\S*$/, '').replace(/[\s,&+/-]+$/, '') + '…' : s;
  }
  const shortOf = t => (t && (t.short || autoShort(t.name))) || '';
  /**
   * Fill in what a task doesn't have yet; never replaces anything already typed.
   * Steps added here are not printed on the daily checklist unless ticked (stepsOnPrint), so the printed pages stay the same length.
   */
  function fill(t, longName) {
    const d = DETAILS[longName || t.name];
    if (!t.short) t.short = d ? d.short : autoShort(t.name);
    if (t.desc == null || t.desc === '') t.desc = d ? d.desc : '';
    if (!t.skills) t.skills = [...(t.categoryId && t.categoryId !== 'driver' ? ['cat:' + t.categoryId] : []), ...(d ? d.skills : [])];
    if (t.training == null) t.training = d ? d.training : '';
    const had = (t.instructions || []).length > 0;
    if (t.stepsOnPrint == null) t.stepsOnPrint = had;
    if (!had) t.instructions = d && d.steps ? d.steps.slice() : [];
    return t;
  }
  root.MHM = root.MHM || {};
  root.MHM.TaskDetails = { DETAILS, autoShort, shortOf, fill };
})(typeof window !== 'undefined' ? window : globalThis);
