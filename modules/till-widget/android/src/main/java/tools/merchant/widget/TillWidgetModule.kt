package tools.merchant.widget

import android.appwidget.AppWidgetManager
import android.content.ComponentName
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class TillWidgetModule : Module() {
    override fun definition() = ModuleDefinition {
        Name("TillWidget")
        Function("publish") { snapshot: String ->
            val context = appContext.reactContext ?: return@Function
            ShiftWidget.storage(context).edit().putString("summary", snapshot.ifEmpty { null }).apply()
            val manager = AppWidgetManager.getInstance(context)
            val ids = manager.getAppWidgetIds(ComponentName(context, ShiftWidget::class.java))
            ShiftWidget().onUpdate(context, manager, ids)
        }
    }
}
