import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../localization/app_strings.dart';
import '../theme/app_theme.dart';
import '../../data/state/app_controller.dart';

Future<void> showAppLanguageSelectorSheet(BuildContext context) async {
  await showModalBottomSheet<void>(
    context: context,
    isScrollControlled: true,
    shape: const RoundedRectangleBorder(
      borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
    ),
    builder: (ctx) {
      return Consumer(
        builder: (context, ref, _) {
          final currentLang = ref.watch(
            appControllerProvider.select((s) => s.appLanguage),
          );
          final strings = ref.watch(
            appControllerProvider.select((s) => s.strings),
          );
          final controller = ref.read(appControllerProvider.notifier);
          final isDark = Theme.of(context).brightness == Brightness.dark;

          return SafeArea(
            child: Padding(
              padding: const EdgeInsets.fromLTRB(20, 18, 20, 24),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Container(
                        padding: const EdgeInsets.all(8),
                        decoration: BoxDecoration(
                          color: isDark
                              ? AppColors.darkAccent.withValues(alpha: 0.18)
                              : AppColors.navy.withValues(alpha: 0.1),
                          borderRadius: BorderRadius.circular(10),
                        ),
                        child: Icon(
                          Icons.translate_rounded,
                          color: isDark ? AppColors.darkAccent : AppColors.navy,
                          size: 22,
                        ),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Text(
                          strings.languageSelectorTitle,
                          style: const TextStyle(
                            fontSize: 18,
                            fontWeight: FontWeight.w800,
                          ),
                        ),
                      ),
                      IconButton(
                        tooltip: strings.close,
                        onPressed: () => Navigator.pop(ctx),
                        icon: const Icon(Icons.close),
                      ),
                    ],
                  ),
                  const SizedBox(height: 8),
                  Text(
                    strings.languageSelectorSubtitle,
                    style: TextStyle(
                      fontSize: 13,
                      color: AppColors.textSecondaryColor(context),
                      height: 1.35,
                    ),
                  ),
                  const SizedBox(height: 16),
                  ...AppLanguage.values.map((lang) {
                    final isSelected = currentLang == lang;
                    return Padding(
                      padding: const EdgeInsets.only(bottom: 10),
                      child: Card(
                        elevation: 0,
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(14),
                          side: BorderSide(
                            color: isSelected
                                ? (isDark ? AppColors.darkAccent : AppColors.navy)
                                : AppColors.cardBorderColor(context),
                            width: isSelected ? 2 : 1,
                          ),
                        ),
                        child: InkWell(
                          borderRadius: BorderRadius.circular(14),
                          onTap: () async {
                            Navigator.pop(ctx);
                            await controller.setLanguage(lang);
                            if (context.mounted) {
                              ScaffoldMessenger.of(context).hideCurrentSnackBar();
                              ScaffoldMessenger.of(context).showSnackBar(
                                SnackBar(
                                  duration: const Duration(seconds: 3),
                                  content: Text(
                                    AppStrings.of(lang).languageChangedTo(lang.label),
                                  ),
                                ),
                              );
                            }
                          },
                          child: Padding(
                            padding: const EdgeInsets.symmetric(
                              horizontal: 14,
                              vertical: 14,
                            ),
                            child: Row(
                              children: [
                                Container(
                                  width: 40,
                                  height: 40,
                                  alignment: Alignment.center,
                                  decoration: BoxDecoration(
                                    color: isSelected
                                        ? (isDark
                                            ? AppColors.darkAccent
                                                .withValues(alpha: 0.25)
                                            : AppColors.navy
                                                .withValues(alpha: 0.1))
                                        : (isDark
                                            ? AppColors.darkCardBorder
                                            : const Color(0xFFE2E8F0)),
                                    borderRadius: BorderRadius.circular(10),
                                  ),
                                  child: Text(
                                    lang.flag,
                                    style: const TextStyle(fontSize: 22),
                                  ),
                                ),
                                const SizedBox(width: 14),
                                Expanded(
                                  child: Column(
                                    crossAxisAlignment: CrossAxisAlignment.start,
                                    children: [
                                      Row(
                                        children: [
                                          Text(
                                            lang.label,
                                            style: const TextStyle(
                                              fontSize: 15.5,
                                              fontWeight: FontWeight.w800,
                                            ),
                                          ),
                                          if (isSelected) ...[
                                            const SizedBox(width: 8),
                                            Container(
                                              padding: const EdgeInsets.symmetric(
                                                horizontal: 7,
                                                vertical: 2,
                                              ),
                                              decoration: BoxDecoration(
                                                color: AppColors.softEmerald(
                                                  context,
                                                ),
                                                borderRadius:
                                                    BorderRadius.circular(6),
                                              ),
                                              child: Text(
                                                strings.active,
                                                style: const TextStyle(
                                                  fontSize: 10.5,
                                                  fontWeight: FontWeight.w800,
                                                  color: AppColors.emerald,
                                                ),
                                              ),
                                            ),
                                          ],
                                        ],
                                      ),
                                      const SizedBox(height: 3),
                                      Text(
                                        lang.subtitle,
                                        style: TextStyle(
                                          fontSize: 12.5,
                                          color: AppColors.textSecondaryColor(
                                            context,
                                          ),
                                        ),
                                      ),
                                    ],
                                  ),
                                ),
                                Radio<AppLanguage>(
                                  value: lang,
                                  groupValue: currentLang,
                                  onChanged: (val) async {
                                    if (val == null) return;
                                    Navigator.pop(ctx);
                                    await controller.setLanguage(val);
                                  },
                                ),
                              ],
                            ),
                          ),
                        ),
                      ),
                    );
                  }),
                ],
              ),
            ),
          );
        },
      );
    },
  );
}

class LanguageToggleButton extends ConsumerWidget {
  final bool showLabel;
  final Color? color;

  const LanguageToggleButton({
    super.key,
    this.showLabel = false,
    this.color,
  });

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final language = ref.watch(
      appControllerProvider.select((s) => s.appLanguage),
    );
    final strings = ref.watch(
      appControllerProvider.select((s) => s.strings),
    );
    final tooltip = 'Bahasa: ${language.label} (Ketuk untuk ganti / Tap to switch)';

    final effectiveColor = color ??
        (Theme.of(context).brightness == Brightness.dark
            ? Colors.white
            : AppColors.textPrimary);

    if (showLabel) {
      return OutlinedButton.icon(
        style: OutlinedButton.styleFrom(
          foregroundColor: effectiveColor,
          side: BorderSide(color: effectiveColor.withValues(alpha: 0.5)),
          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
          minimumSize: const Size(44, 38),
        ),
        onPressed: () => ref.read(appControllerProvider.notifier).toggleLanguage(),
        onLongPress: () => showAppLanguageSelectorSheet(context),
        icon: Text(language.flag, style: const TextStyle(fontSize: 16)),
        label: Text(
          language.shortLabel,
          style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 13),
        ),
      );
    }

    return Tooltip(
      message: tooltip,
      child: InkWell(
        borderRadius: BorderRadius.circular(8),
        onTap: () {
          final nextLang = language == AppLanguage.en
              ? AppLanguage.id
              : AppLanguage.en;
          ref.read(appControllerProvider.notifier).setLanguage(nextLang);
          ScaffoldMessenger.of(context).hideCurrentSnackBar();
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(
              duration: const Duration(seconds: 3),
              content: Text(AppStrings.of(nextLang).languageChangedTo(nextLang.label)),
              action: SnackBarAction(
                label: nextLang == AppLanguage.en ? 'SETTINGS' : 'PILIHAN LAIN',
                textColor: Colors.amberAccent,
                onPressed: () => showAppLanguageSelectorSheet(context),
              ),
            ),
          );
        },
        onLongPress: () => showAppLanguageSelectorSheet(context),
        child: Container(
          padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 5),
          margin: const EdgeInsets.symmetric(horizontal: 4),
          decoration: BoxDecoration(
            border: Border.all(color: effectiveColor.withValues(alpha: 0.35)),
            borderRadius: BorderRadius.circular(8),
          ),
          child: Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              Text(language.flag, style: const TextStyle(fontSize: 14)),
              const SizedBox(width: 4),
              Text(
                language.shortLabel,
                style: TextStyle(
                  color: effectiveColor,
                  fontWeight: FontWeight.w800,
                  fontSize: 12,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
