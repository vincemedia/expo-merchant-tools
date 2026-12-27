package tools.merchant.widget

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.appwidget.AppWidgetProviderInfo
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.text.format.DateFormat
import android.view.View
import android.widget.RemoteViews
import org.json.JSONObject
import java.util.Date

class ShiftWidget : AppWidgetProvider() {
    companion object {
        fun storage(context: Context) = context.getSharedPreferences("shift_widget", Context.MODE_PRIVATE)
    }

    override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) {
        ids.forEach { render(context, manager, it, manager.getAppWidgetOptions(it)) }
    }

    override fun onAppWidgetOptionsChanged(context: Context, manager: AppWidgetManager, id: Int, options: Bundle) {
        render(context, manager, id, options)
    }

    private fun render(context: Context, manager: AppWidgetManager, id: Int, options: Bundle) {
        val views = RemoteViews(context.packageName, R.layout.my_shift)
        val home = options.getInt(AppWidgetManager.OPTION_APPWIDGET_HOST_CATEGORY) ==
            AppWidgetProviderInfo.WIDGET_CATEGORY_HOME_SCREEN
        val compact = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 300) < 225
        views.setViewVisibility(R.id.shift_icon, if (compact) View.GONE else View.VISIBLE)
        val summary = runCatching { JSONObject(storage(context).getString("summary", null) ?: "") }.getOrNull()
        val at = summary?.optLong("asOf") ?: 0L
        if (summary != null && System.currentTimeMillis() - at in 0L until 7_200_000L) {
            val mode = summary.optString("mode")
            val time = DateFormat.getTimeFormat(context).format(Date(at))
            val stamp = if (mode.isEmpty()) time else "$mode · $time"
            val action = summary.optString("action", "Open till")
            views.setImageViewResource(R.id.shift_icon,
                if (summary.optBoolean("urgent")) R.drawable.shift_attention else R.drawable.shift_bag)
            views.setTextViewText(R.id.shift_time, stamp)
            views.setTextViewText(R.id.shift_headline, if (home) summary.optString("headline") else context.getString(R.string.shift_brand))
            views.setTextViewText(R.id.shift_detail, if (home) summary.optString("detail") else "")
            views.setTextViewText(R.id.shift_action, "$action ↗")
        } else {
            // Hosts can reapply RemoteViews over a previous user's view.
            // Reset every dynamic field on lock, expiry or missing data.
            if (summary != null) storage(context).edit().remove("summary").apply()
            views.setImageViewResource(R.id.shift_icon, R.drawable.shift_bag)
            views.setTextViewText(R.id.shift_time, "")
            views.setTextViewText(R.id.shift_headline, context.getString(R.string.shift_brand))
            views.setTextViewText(R.id.shift_detail, context.getString(R.string.shift_hint))
            views.setTextViewText(R.id.shift_action, context.getString(R.string.shift_open))
        }
        views.setViewVisibility(R.id.shift_detail, if (compact) View.GONE else View.VISIBLE)
        val launch = context.packageManager.getLaunchIntentForPackage(context.packageName) ?: return
        val intent = Intent(Intent.ACTION_VIEW, Uri.parse("merchanttools:///?widget=shift")).apply {
            component = launch.component
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP
        }
        views.setOnClickPendingIntent(R.id.shift_card, PendingIntent.getActivity(context, 0, intent,
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT))
        manager.updateAppWidget(id, views)
    }
}
