package pl.kabak.animeclicker;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertTrue;
import android.app.Instrumentation;
import android.graphics.Bitmap;
import android.view.ViewGroup;
import android.webkit.WebView;
import androidx.test.core.app.ActivityScenario;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import java.io.FileOutputStream;
import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.TimeUnit;
import org.junit.Test;
import org.junit.runner.RunWith;

@RunWith(AndroidJUnit4.class)
public class GameTest {
    private String evaluate(ActivityScenario<MainActivity> scenario, String script) throws Exception {
        ArrayBlockingQueue<String> response = new ArrayBlockingQueue<>(1);
        scenario.onActivity(activity -> {
            ViewGroup content = activity.findViewById(android.R.id.content);
            ((WebView) content.getChildAt(0)).evaluateJavascript(script, response::offer);
        });
        return response.poll(5, TimeUnit.SECONDS);
    }

    private void waitForGame(ActivityScenario<MainActivity> scenario) throws Exception {
        for (int attempt = 0; attempt < 100; attempt++) {
            if ("true".equals(evaluate(scenario,
                    "document.readyState === 'complete' && !!document.querySelector('#buy0')"))) return;
            Thread.sleep(150);
        }
        throw new AssertionError("Game assets did not load");
    }

    @Test public void recruitClaimAndReload() throws Exception {
        Instrumentation test = InstrumentationRegistry.getInstrumentation();
        try (ActivityScenario<MainActivity> scene = ActivityScenario.launch(MainActivity.class)) {
            waitForGame(scene);
            Thread.sleep(400);
            Bitmap screen = test.getUiAutomation().takeScreenshot();
            try (FileOutputStream stream = test.getTargetContext().openFileOutput("game.png", 0)) {
                assertTrue(screen.compress(Bitmap.CompressFormat.PNG, 100, stream));
            }
            assertEquals("true", evaluate(scene,
                    "document.querySelector('nav').getBoundingClientRect().bottom <= window.innerHeight + 1" +
                    " && document.querySelector('#buy0').getBoundingClientRect().bottom < document.querySelector('nav').getBoundingClientRect().top"));
            assertEquals("true", evaluate(scene,
                    "for(let i=0;i<15;i++) document.querySelector('#orb').click();" +
                    "document.querySelector('#buy0').click(); document.querySelectorAll('nav button')[2].click();" +
                    "document.querySelector('#buy0').click(); document.querySelector('#buy0').textContent === 'Odebrano'"));
            scene.recreate();
            waitForGame(scene);
            assertEquals("true", evaluate(scene, "document.querySelector('#lv0').textContent === 'Poz. 1'"));
            assertEquals("true", evaluate(scene,
                    "document.querySelectorAll('nav button')[1].click(); !!document.querySelector('#buy3')"));
            assertEquals("true", evaluate(scene,
                    "document.querySelectorAll('nav button')[3].click(); document.querySelector('#restart').disabled"));
        }
    }
}
