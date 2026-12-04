import React from "react";
import { useLanguage } from "@/lib/i18n/language-context";

export function ProfileHeading() {
  const { dict, dir } = useLanguage();
  const t = dict.pharmacist.profile;
  return (
    <div
      dir={dir}
      className="border-b border-[#e9effd] dark:border-[#292b2f] flex flex-col gap-[8px] items-start pb-[16px] w-full"
      data-node-id="609:12291"
      data-name="Page heading"
    >
      <h1
        className="font-bold text-[32px] leading-[39px] text-[#01091e] dark:text-[#fbfeff] tracking-tight"
        data-node-id="609:12292"
      >
        {t.title}
      </h1>
      <p
        className="font-normal text-[15px] leading-[21px] text-[#41474f] dark:text-[#bacfd7]"
        data-node-id="609:12293"
      >
        {t.description}
      </p>
    </div>
  );
}
