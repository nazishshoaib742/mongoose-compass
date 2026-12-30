# Using MongoDB Compass with Lessons 6 to 9

## 1. Connect Compass
1. Open MongoDB Compass.
2. Connection string: `mongodb://localhost:27017`, then click **Connect**.
3. Our code connects to the same server using `mongodb://127.0.0.1:27017/studentdb` (see `config/db.js`).

If Compass connects, MongoDB is running. If our code fails with ECONNREFUSED, check that the URL in `config/db.js` is `127.0.0.1:27017`.

## 2. Run the project
    npm install          (once)
    npm run check        (tests the connection)
    npm run seed         (adds 15 students)
    npm run lesson6      (or lesson7, lesson8, lesson9)

## 3. Find your data in Compass
1. Press the **refresh** button next to the Databases list.
2. Open database **studentdb**, then collection **students**.
   (Mongoose turns the model `Student` into the collection `students`.)
3. The **Documents** tab shows each student. `_id` is the ID you copy for Postman tests (GET, PATCH, DELETE by ID).

The database and collection appear only after the first insert.

## 4. Lesson 6: CRUD, check results in Compass
After each Postman request, press **Refresh** in the Documents tab:
- POST adds a document
- PATCH changes its fields (and `updatedAt`)
- DELETE removes it

## 5. Lesson 7: same queries in Compass
Type these in the **Filter** box and click **Find**:

    { department: "IT", semester: 4 }
    { age: { $gt: 20 } }
    { name: { $regex: "ali", $options: "i" } }
    { semester: { $in: [2, 4, 6] } }
    { $or: [ { department: "IT" }, { department: "Computer Science" } ] }
    { $and: [ { age: { $gt: 20 } }, { semester: 4 } ] }

Click **Options** to see **Sort**: `{ name: 1 }` (A to Z) or `{ name: -1 }` (Z to A).

## 6. Lesson 8: pagination in Compass
Click **Options**, then set:
- Sort: `{ createdAt: -1, _id: -1 }`
- Skip: `5`
- Limit: `5`

Click **Find**: you see students 6 to 10 (page 2). The top right shows how many documents match. Skip = (page - 1) x limit.

## 7. Lesson 9: validation and unique email
- **Important:** adding a document in Compass (Add Data -> Insert Document) skips Mongoose validation. Only requests through our API are validated. Use Postman to test the rules.
- Open the **Indexes** tab: after running Lesson 9 you see `email_1` marked **UNIQUE**. That index is what blocks duplicate emails (error 11000).
- If the unique index cannot be created because duplicate emails already exist, delete the collection (next section) and run `npm run seed` again.

## 8. Reset the data
- In Compass: open **students**, click the **trash/Drop Collection** icon and confirm.
- Or run `npm run seed` (it deletes all students and inserts 15 new ones).

## 9. Common problems
| Problem | Fix |
|---|---|
| `studentdb` not in Compass | Insert data first (`npm run seed`), then Refresh |
| ECONNREFUSED in Node | Use `127.0.0.1` in `config/db.js`; make sure MongoDB is running |
| Compass shows old data | Press Refresh in the Documents tab |
| Duplicate email still accepted | Drop the collection, restart `npm run lesson9` so the unique index builds |
| Port 5000 in use | Stop the other lesson server with Ctrl + C |
