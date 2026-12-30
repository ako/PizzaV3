# MDL cheat sheet

The traps this project ran into, and the forms that work here. It does not replace `./mxcli syntax <topic>`, which is always
right when the two disagree. Look up a topic once, and add a line here if it cost you a failed run.

## Forms that work

```sql
mdl 1;
/** This comment becomes the documentation of the element. */
CREATE OR MODIFY MICROFLOW Ordering."Example" ($Order: Ordering."CustomerOrder") RETURNS Boolean AS $Done FOLDER 'Cart'
BEGIN
  DECLARE $Count Integer = 0;
  RETRIEVE $Line FROM Ordering."OrderLine" WHERE Ordering.OrderLine_CustomerOrder = $Order FIRST;
  @caption 'Nothing ordered?'
  IF $Line = empty THEN
    RETURN false;
  END IF;
  SET $Count = $Count + 1;
  $Text = CALL MICROFLOW Catalog."Money_Format" (Amount = $Line/UnitPrice);
  CHANGE $Order ("PaymentLabel" = $Text);
  RETURN true;
END;
```

`CREATE OR MODIFY` keeps the element and everything that refers to it. `FOLDER` stands after the parameters and the return
type of a flow, but directly after the name of a page, snippet or Java action.

## Traps when writing

| Trap | What to do |
|---|---|
| `RETURN` inside a loop is refused (CE0068) | set a variable in the loop, return after it |
| An object cannot be declared or assigned with `DECLARE` or `SET` (CE0053, CE7247) | get it from a parameter, a retrieve, a create or a called flow |
| Assigning a value without `SET` is refused under `mdl 1` | `SET $I = $I + 1;`, but `$List = FILTER …` and `$Object = CREATE …` without it |
| `CHANGE` sets its attributes one by one, so a later expression reads the value an earlier one just set | calculate with a variable before the `CHANGE` |
| `CASE` over an enumeration needs `(empty)` (CE0079), and has no `ELSE` | one `WHEN` per value plus `WHEN (empty)` |
| A `{` in a text is read as a parameter (CE0712) | pass the text as a parameter: `'{1}' WITH ({1} = '…')` |
| A list or data view directly in a layout is refused (CE6086) | put it in a snippet and call the snippet |
| A flow used from a page or nanoflow without a role is refused (CE0106) | grant the role in the same script |
| `AriaLabel` on a text box is dropped | use the label of the text box |
| An element must exist before something refers to it | order the statements; pages that refer to each other first get an empty version (`mdlsource/ui/99-stubs.xml`) |

## Traps when running

| Trap | What to do |
|---|---|
| Unit tests about time fail when the simulation runs faster (US-125, US-194, US-270) | run them at speed 1: `tools/app.sh 1` or `./mxcli verify --stages test` |
| Unit tests have no current user and roll back afterwards | create what a test needs inside the test; seed data comes from the startup flow |
| Six sessions at most without a licence; then pages end on `/p/error` | sign out at the end of a script; `tools/app.sh` restarts the app and so ends all sessions |
| `mxcli test` puts a temporary `MxTest` module in the model | never commit `themesource/mxtest` or that module; stop the app before a commit |
| `psql` waits for a password | set `PGPASSWORD=mendix` |
| Searching output for "error" also finds help texts | look at the exit code |
