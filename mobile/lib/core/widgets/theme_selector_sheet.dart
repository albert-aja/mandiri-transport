import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../theme/app_theme.dart';
import '../../data/state/app_controller.dart';

Future<void> showAppThemeSelectorSheet(BuildContext context) async {
  await showModalBottomSheet<void>(
    context: context,
    isScrollControlled: true,
    shape: const RoundedRectangleBorder(
      borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
    ),
    builder: (ctx) {
      return Consumer(
        builder: (context, ref, _) {
          final currentMode = ref.watch(
            appControllerProvider.select((s) => s.appThemeMode),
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
                          Icons.palette_rounded,
                          color: isDark ? AppColors.darkAccent : AppColors.navy,
                          size: 22,
                        ),
                      ),
                      const SizedBox(width: 12),
                      const Expanded(
                        child: Text(
                          'Pilih Tema Tampilan',
                          style: TextStyle(
                            fontSize: 18,
                            fontWeight: FontWeight.w800,
                          ),
                        ),
                      ),
                      IconButton(
                        tooltip: 'Tutup',
                        onPressed: () => Navigator.pop(ctx),
                        icon: const Icon(Icons.close),
                      ),
                    ],
                  ),
                  const SizedBox(height: 8),
                  Text(
                    'Anda bebas menentukan tema yang diinginkan. Aplikasi tidak akan beralih sendiri secara otomatis tanpa persetujuan Anda.',
                    style: TextStyle(
                      fontSize: 13,
                      color: AppColors.textSecondaryColor(context),
                      height: 1.35,
                    ),
                  ),
                  const SizedBox(height: 16),
                  ...AppThemeMode.values.map((mode) {
                    final isSelected = currentMode == mode;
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
                            await controller.setThemeMode(mode);
                            if (context.mounted) {
                              ScaffoldMessenger.of(context).hideCurrentSnackBar();
                              ScaffoldMessenger.of(context).showSnackBar(
                                SnackBar(
                                  duration: const Duration(seconds: 3),
                                  content: Text('Tema diatur ke: ${mode.label}'),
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
                                CircleAvatar(
                                  radius: 20,
                                  backgroundColor: isSelected
                                      ? (isDark
                                          ? AppColors.darkAccent
                                          : AppColors.navy)
                                      : (isDark
                                          ? AppColors.darkCardBorder
                                          : const Color(0xFFE2E8F0)),
                                  child: Icon(
                                    mode.icon,
                                    size: 20,
                                    color: isSelected
                                        ? (isDark ? AppColors.navyDark : Colors.white)
                                        : AppColors.textSecondaryColor(context),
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
                                            mode.label,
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
                                                color: AppColors.softEmerald(context),
                                                borderRadius:
                                                    BorderRadius.circular(6),
                                              ),
                                              child: const Text(
                                                'AKTIF',
                                                style: TextStyle(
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
                                        mode.description,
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
                                Radio<AppThemeMode>(
                                  value: mode,
                                  groupValue: currentMode,
                                  onChanged: (val) async {
                                    if (val == null) return;
                                    Navigator.pop(ctx);
                                    await controller.setThemeMode(val);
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

class ThemeToggleButton extends ConsumerWidget {
  final bool showLabel;
  final Color? color;

  const ThemeToggleButton({
    super.key,
    this.showLabel = false,
    this.color,
  });

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final mode = ref.watch(appControllerProvider.select((s) => s.appThemeMode));
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final icon = isDark ? Icons.light_mode_rounded : Icons.dark_mode_rounded;
    final tooltip = 'Tema: ${mode.label} (Ketuk untuk ganti, tahan untuk menu)';

    if (showLabel) {
      return OutlinedButton.icon(
        style: OutlinedButton.styleFrom(
          foregroundColor: color,
          side: color != null ? BorderSide(color: color!) : null,
          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
          minimumSize: const Size(44, 40),
        ),
        onPressed: () => ref.read(appControllerProvider.notifier).toggleThemeMode(),
        onLongPress: () => showAppThemeSelectorSheet(context),
        icon: Icon(icon, size: 18),
        label: Text(mode.label),
      );
    }

    return IconButton(
      tooltip: tooltip,
      color: color,
      icon: Icon(icon),
      onPressed: () {
        final nextMode = mode == AppThemeMode.dark
            ? AppThemeMode.light
            : AppThemeMode.dark;
        ref.read(appControllerProvider.notifier).setThemeMode(nextMode);
        ScaffoldMessenger.of(context).hideCurrentSnackBar();
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            duration: const Duration(seconds: 3),
            content: Text('Tema diubah ke: ${nextMode.label}'),
            action: SnackBarAction(
              label: 'PILIHAN LAIN',
              textColor: Colors.amberAccent,
              onPressed: () => showAppThemeSelectorSheet(context),
            ),
          ),
        );
      },
    );
  }
}

