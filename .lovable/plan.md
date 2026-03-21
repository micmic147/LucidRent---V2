
# תוכנית תיקון מקיפה לבעיית ה־Workspace והמסכים התקועים

## מה מצאתי
יש כאן בעיה מערכתית אחת שמתבטאת בכמה מסכים:

1. `useWorkspace` עושה בדיקה חד-פעמית ל־`workspace_members` עם `.single()` וללא retry/fallback.  
   אם בחשבון חדש ה־workspace עוד לא נוצר/עוד לא נראה מיד אחרי התחברות, ההוק מחזיר `null` ונשאר ככה.

2. `Auth.tsx` מעביר משתמש חדש ישר לאפליקציה ברגע שיש session, בלי לוודא שסביבת העבודה הושלמה.  
   זה יוצר race condition בהרשמה/כניסה ראשונה.

3. `Settings.tsx` נתקע על `"טוען..."` כי הוא עושה:
   - `enabled: !!workspaceId`
   - ואז `if (isLoading || !form) return "טוען..."`
   כש־`workspaceId` חסר, השאילתה בכלל לא רצה, `isLoading` נהיה `false`, אבל `form` נשאר `null` לנצח.

4. אותו pattern קיים בעוד דפים שתלויים ב־workspace:  
   `Dashboard`, `Properties`, `Compare`, `Contacts`, `SearchMap`, `VisitForm`, `PropertyEdit`.

5. לפי הנתונים הקיימים, הרשומות הציבוריות של המשתמשים שנראים כרגע כן קיימות, לכן הבעיה היא לא רק trigger חסר — אלא גם חוסר עמידות בלקוח למצב שבו ה־workspace עדיין לא זמין או חסר חלקית.

## מה אבנה
### 1. חיזוק backend ליצירת/תיקון סביבת עבודה
אוסיף migration עם פונקציה מאובטחת ואידמפוטנטית, למשל `ensure_current_user_workspace()`:

- יוצרת workspace אם חסר
- יוצרת/מתקנת `profiles`
- יוצרת/מתקנת `workspace_members`
- יוצרת `workspace_preferences` אם חסר
- מחזירה `workspace_id`

בנוסף, אשאיר גם יצירה אוטומטית בהרשמה ע"י re-create הגנתי של trigger ההרשמה, כדי שהמערכת תעבוד גם אוטומטית וגם תוכל לרפא משתמשים שבורים.

## 2. שדרוג `useWorkspace`
אשנה את ההוק כך ש:
- ישתמש ב־`.maybeSingle()` במקום `.single()`
- אם אין membership, יקרא ל־`ensure_current_user_workspace()`
- יבצע fetch מחדש אחרי repair
- יחזיר גם `error` ו־`refresh()`, לא רק `workspaceId` ו־`loading`

המטרה: לא להישאר עם `workspaceId = null` בלי דרך התאוששות.

## 3. חסימת כניסה לאפליקציה עד שה־workspace מוכן
אוסיף guard משותף ברמת ה־layout / protected app flow כך שכל הדפים המוגנים יקבלו:
- מצב טעינה תקין: "מכינים את סביבת העבודה..."
- מצב שגיאה ברור עם כפתור "נסה שוב"
- לא ייכנסו למסכים פנימיים כשה־workspace עדיין לא מוכן

כך נפתור בבת אחת את רוב התקלות במקום לטפל בכל מסך לבד.

## 4. תיקון מסכים רלוונטיים
אעדכן את כל הדפים שתלויים ב־workspace כדי שלא ייתקעו או יציגו מצב שגוי:
- `src/pages/AddProperty.tsx`
- `src/pages/Settings.tsx`
- `src/pages/Dashboard.tsx`
- `src/pages/Properties.tsx`
- `src/pages/Compare.tsx`
- `src/pages/Contacts.tsx`
- `src/pages/SearchMap.tsx`
- `src/pages/VisitForm.tsx`
- `src/pages/PropertyEdit.tsx`
- `src/pages/Profile.tsx` אם צריך

במיוחד:
- `Settings` ו־`PropertyEdit` יקבלו תנאי טעינה נכונים
- לא יהיה יותר מצב של `"טוען..."` אינסופי
- `AddProperty` יציג שגיאת מערכת רק אם באמת נכשל repair, לא בגלל race זמני

## 5. חיזוק flow ההתחברות/הרשמה
ב־`Auth.tsx` אוסיף שלב bootstrap לפני ניווט פנימה:
- אחרי login/signup עם session, נוודא שיש workspace פעיל
- רק אז נעשה `navigate("/")`

זה ימנע מהמשתמש החדש להיכנס לדשבורד/הגדרות לפני שהמערכת מוכנה.

## 6. בדיקות שאבצע אחרי התיקון
### משתמש קיים
אבדוק end-to-end:
1. התחברות
2. כניסה לדשבורד
3. פתיחת הגדרות
4. מעבר ל־Properties / Compare / Contacts / Map
5. הוספת נכס חדש
6. וידוא שהנכס נשמר ומופיע ברשימת הנכסים ובדשבורד

### משתמש חדש
אבדוק end-to-end:
1. הרשמה עם משתמש חדש
2. כניסה ראשונה לאפליקציה
3. וידוא שהדשבורד נטען תקין
4. פתיחת דף ההגדרות
5. הוספת נכס ראשון
6. וידוא שהנכס מופיע ב־Properties, בדשבורד, וזמין לבחירה ב־Compare

## קבצים שאשנה
### Backend
- migration חדשה ב־`supabase/migrations/`
  - re-create trigger להרשמה
  - פונקציית repair/ensure למשתמש הנוכחי

### Frontend
- `src/hooks/useWorkspace.ts`
- `src/pages/Auth.tsx`
- `src/components/AppLayout.tsx` או guard משותף חדש
- `src/pages/Settings.tsx`
- `src/pages/AddProperty.tsx`
- ושאר דפי workspace הרלוונטיים

## הערות טכניות
- לא אגע ב־`src/integrations/supabase/client.ts`
- התיקון יהיה idempotent כדי לא ליצור workspaces כפולים
- אעדיף repair עצמי דרך backend במקום להסתמך רק על refresh ידני
- אטפל גם במקרי חסר חלקי: יש workspace אבל אין preferences / membership / profile
