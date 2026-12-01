using UnityEngine;

// The mods' hotfix DLL. The DLL mod's data hook adds two persistent calls of this method to the
// world camera's camera-live UnityEvent; the game's own HybridCLR bootstrap stub behind that
// name loads this package from its LocalLow CodeRes folder, and the second call runs this body.
//
// Identity requirements (must match the game's AOT stub): the output file name is the assembly
// name (Assembly-CSharp.dll), a global static class CsHotfix with exactly one method,
// public static void ApplyHotfix2().
//
// Keep the image MINIMAL: one type, one method, everything inline. No static fields, no nested
// types, no extra methods — an enriched image loads but every dispatch fails at bind time on
// this game build ("ExecutionEngineException: method not exist"). Rebuild with
// maintainer-tools/build-dll.js; both the source and the compiled DLL are committed.
public static class CsHotfix
{
    public static void ApplyHotfix2()
    {
        Debug.Log("[luk-mods] hotfix DLL loaded");
    }
}
