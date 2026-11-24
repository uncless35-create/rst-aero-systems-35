import Link from "next/link";
import { TelegramIcon } from "@/components/storefront/telegram-icon";
import { SELLER, SITE } from "@/lib/constants";
import { telegramBotUrl } from "@/lib/telegram-link";

export function Footer() {
  const telegramUrl = telegramBotUrl();

  return (
    <footer className="mt-16 border-t border-border">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="text-base font-bold tracking-tight">RST AERO SYSTEMS</p>
          <p className="mt-2 text-sm text-muted-foreground">{SITE.tagline}</p>
        </div>
        <div className="space-y-2 text-sm">
          <p className="font-medium">Магазин</p>
          <Link href="/catalog" className="block text-muted-foreground hover:text-foreground">Каталог</Link>
          <Link href="/favorites" className="block text-muted-foreground hover:text-foreground">Избранное</Link>
          <Link href="/cart" className="block text-muted-foreground hover:text-foreground">Корзина</Link>
        </div>
        <div className="space-y-2 text-sm">
          <p className="font-medium">Информация</p>
          <Link href="/about" className="block text-muted-foreground hover:text-foreground">О компании</Link>
          <Link href="/delivery-payment" className="block text-muted-foreground hover:text-foreground">Доставка и оплата</Link>
          <Link href="/warranty" className="block text-muted-foreground hover:text-foreground">Гарантия и возврат</Link>
          <Link href="/contacts" className="block text-muted-foreground hover:text-foreground">Контакты</Link>
          <Link href="/privacy" className="block text-muted-foreground hover:text-foreground">Политика конфиденциальности</Link>
        </div>
        <div className="space-y-2 text-sm">
          <p className="font-medium">Контакты</p>
          <a href={`tel:${SITE.phone.replace(/[^+\d]/g, "")}`} className="block text-muted-foreground hover:text-foreground">{SITE.phone}</a>
          <a href={`mailto:${SITE.email}`} className="block text-muted-foreground hover:text-foreground">{SITE.email}</a>
          {telegramUrl ? (
            <a
              href={telegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground"
            >
              <TelegramIcon className="size-4 text-[#2AABEE]" />
              Написать менеджеру в Telegram
            </a>
          ) : null}
        </div>
      </div>
      <div className="space-y-1 border-t border-border px-4 py-6 text-center text-xs text-muted-foreground">
        <p>© {new Date().getFullYear()} RST AERO SYSTEMS. Все права защищены.</p>
        <p>
          {SELLER.shortName}, ИНН {SELLER.inn}, ОГРНИП {SELLER.ogrnip}
        </p>
      </div>
    </footer>
  );
}
