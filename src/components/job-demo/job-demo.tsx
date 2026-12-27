import { useTranslations } from "next-intl"
import { MoreLink, Section } from "@/components/agents/parts"
import recorded from "../../../examples/pay-on-acceptance/recorded.json"
import { CONTRACT_IN_PLAYGROUND, ContractCode } from "./contract-code"
import { JobDemoClient } from "./job-demo-client"

/** Lets a visitor try to get the money out of the contract. Pages wrap it in <ClientMessages pick={["jobDemo"]}>. */
export function JobDemo({ showLink = true }: { showLink?: boolean }) {
  const t = useTranslations("jobDemo")
  return (
    <Section id="try" title={t("title")} text={t("text")}>
      <JobDemoClient
        before={recorded.beforeDeadline}
        after={recorded.afterDeadline}
        contract={<><ContractCode /><MoreLink href={CONTRACT_IN_PLAYGROUND} event="contract_playground" className="mt-3 px-2">{t("edit")}</MoreLink></>}
      />
      {showLink && <MoreLink href="/build/quickstart" className="mt-6">{t("computer")}</MoreLink>}
    </Section>
  )
}
