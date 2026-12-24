<!-- 원문: https://arize.com/docs/phoenix/settings/data-retention | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 데이터 보존

기본적으로 Phoenix는 모든 데이터를 저장하고 보존하며, 데이터 보존은 전적으로 사용자가 제어합니다. 하지만 프로덕션 환경에서는 오래된 데이터를 삭제해야 할 타당한 이유가 있을 수 있습니다.

데이터 보존이 기본적으로 무기한인 것과 마찬가지로 Phoenix는 데이터 삭제도 제한하지 않습니다. 특정 프로젝트, 트레이스, 데이터셋, 실험, 프롬프트가 더 이상 필요하지 않으면 UI와 REST API에서 이러한 리소스를 삭제할 수 있습니다.

## 프로젝트 보존 정책

Phoenix 9.0 이상에서는 보존 정책을 설정해 프로젝트에서 트레이스를 자동으로 삭제할 수 있습니다. 보존 정책은 시간을 기준으로 하거나 트레이스 수를 기준으로 할 수 있습니다.

[다이어그램: 보존 정리 작업은 매시간 확인하고 정책의 일정에 따라 트레이스를 삭제합니다](https://storage.googleapis.com/arize-phoenix-assets/assets/images/docs-diagrams/data-retention.html?theme=light&layout=wide&v=3e064e8f894134ea)

백그라운드 정리 작업이 UTC 기준으로 매시간 시작 시점에 보존 정책을 확인합니다. 정책은 일정과 일치하는 시각에만 트레이스를 삭제합니다. 그 시각 사이에는 한도를 넘은 트레이스가 데이터베이스에 남아 있습니다. 정책이 실행되면 규칙과 일치하는 트레이스를 최대 1,000개씩 묶어 삭제합니다. 최대 일수 규칙은 시작 시간이 그 일수보다 오래된 트레이스와 일치합니다. 다이어그램은 예시로 30일 규칙이 있는 `Default` 정책을 보여 줍니다.

기본적으로 Phoenix에는 `Default`라는 프로젝트 보존 정책이 하나 있습니다. 달리 지정하지 않으면 인스턴스의 모든 프로젝트가 이 보존 정책과 연결됩니다. `Default` 정책은 0일로 지정되어 있으며, 이는 "Indefinite"(무기한) 보존과 같습니다.

!!! info

    여러 당사자의 데이터 거버넌스, 명시적인 보존 및 접근 정책, 이해관계자 전반의 감사 가능성이 필요하면 [Arize AX](https://arize.com/docs/ax/security-and-settings/data-fabric?utm_source=phoenix-docs&utm_medium=web&utm_campaign=px-to-ax&utm_content=data-retention)가 소유권과 통제 경계가 정의된 데이터 패브릭을 제공합니다.

### 기본 보존 정책 설정하기

기본 보존 정책은 배포 시점에 `PHOENIX_DEFAULT_RETENTION_POLICY_DAYS` 환경 변수로 설정할 수 있습니다. 처음부터 모든 프로젝트에 일관된 보존 정책을 적용하려는 셀프 호스팅 배포에 특히 유용합니다.

**환경 변수 설정:**

- `PHOENIX_DEFAULT_RETENTION_POLICY_DAYS=0`(기본값) - 무기한 보존, 자동 정리 없음
- `PHOENIX_DEFAULT_RETENTION_POLICY_DAYS=30` - 30일보다 오래된 트레이스를 자동으로 삭제
- `PHOENIX_DEFAULT_RETENTION_POLICY_DAYS=7` - 7일보다 오래된 트레이스를 자동으로 삭제

Helm을 사용할 때는 `values.yaml`에서 설정할 수 있습니다.

```yaml
database:
  defaultRetentionPolicyDays: 30  # Set to desired number of days
```

Docker를 직접 사용할 때는 다음과 같습니다.

```bash
docker run -e PHOENIX_DEFAULT_RETENTION_POLICY_DAYS=30 arizephoenix/phoenix
```

**중요 사항:**

- 이 설정은 모든 프로젝트에 적용되는 기본 보존 정책에만 영향을 줍니다
- 개별 프로젝트는 여전히 Phoenix UI에서 이 설정을 재정의할 수 있습니다
- Phoenix는 새 데이터베이스로 처음 시작해 `Default` 정책을 만들 때에만 이 변수를 읽습니다. 나중에 변수를 바꿔도 효과가 없습니다. 기존 `Default` 정책을 변경하려면 Phoenix UI에서 편집하세요
- 정리는 보존 정책의 일정에 따라 실행됩니다. `Default` 정책의 일정은 `0 0 * * 0`으로, 매주 일요일 00:00 UTC입니다

![Default Project Retention Policy 패널이 있는 General 설정 페이지. Maximum Trace Retention in Days는 0이며, 플랫폼 세부 정보와 데이터베이스 사용량 차트가 옆에 있습니다](../../../phoenix/img/assets_images_phoenix-docs-images_settings_settings-general-default-retention-2026-12.webp)

*기본적으로 Phoenix는 보낸 모든 데이터를 보관합니다. 값이 0일이면 정책이 없다는 뜻입니다*

모든 프로젝트에서 트레이스를 정해진 일수 동안 보관하려면 `Default` 정책의 최대 일수를 설정합니다. 현재 프로젝트와 앞으로 만들 프로젝트에 적용됩니다. 플레이그라운드 스팬을 더 빨리 삭제하는 경우처럼 한 프로젝트에 다른 정책을 적용하려면 **Data Retention** 탭에서 정책을 만드세요.

![이름 one week, 7일, 트레이스 수 없음, 일정 0 0 * * 0이 입력된 New Retention Policy 대화 상자. 미리 보기에는 This policy will delete traces older than 7 days, at 12:00 AM, only on Sunday (UTC)라고 표시됩니다](../../../phoenix/img/assets_images_phoenix-docs-images_settings_settings-retention-new-policy-2026-12.webp)

*대화 상자 오른쪽의 미리 보기는 새 정책이 무엇을 언제 삭제하는지 설명합니다*

정책은 다음으로 구성됩니다.

* **name** - 다른 사람이 이해할 수 있는 읽기 쉬운 이름(예: "one week")
* **rule** - 트레이스를 삭제하게 만드는 최대 일수 및/또는 트레이스 수
* **schedule** - 정책이 적용되는 시점에 대한 CRON 일정. 일정은 UTC 기준입니다. 분 필드는 `0`이어야 하고, 일 필드와 월 필드는 `*`여야 합니다. 방해를 최소화하려면(방해가 있다면) 업무 외 시간에 하는 것이 좋습니다

정책을 만든 뒤에는 프로젝트 설정으로 이동해 정책을 프로젝트와 연결할 수 있습니다. 이 작업을 수행하려면 관리자여야 합니다.

![playground 프로젝트의 Config 탭. Data Retention 섹션에서 one week 정책이 선택되어 있고, 일요일 12:00 AM(UTC)에 7일보다 오래된 트레이스를 삭제한다고 설명합니다](../../../phoenix/img/assets_images_phoenix-docs-images_settings_project-config-retention-2026-12.webp)

*프로젝트 Config 탭의 Data Retention 섹션에서 정책을 선택합니다*

<br></br>

<iframe src="https://cdn.iframe.ly/Glgk78D" title=""></iframe>

보존 정책을 설정하는 방법

### 빈 세션 자동 정리

보존 정책(또는 수동 삭제)이 세션에 속한 마지막 트레이스를 제거하면 비게 된 세션이 자동으로 정리됩니다. Phoenix는 보존 정책을 적용하는 매시간 정리 작업에서, 남은 트레이스가 없고 마지막 활동이 한 시간보다 오래된 세션을 삭제합니다. 이렇게 하면 트레이스가 만료된 뒤 빈 "유령" 세션이 세션 UI에 남지 않습니다. 세션의 마지막 활동 시간은 새 트레이스가 올 때마다 갱신되므로 활성 세션과 진행 중인 수집은 영향을 받지 않습니다. 설정이 필요하지 않습니다.

## 트레이스 수동 삭제하기

프로젝트에서 특정 날짜보다 오래된 트레이스를 삭제하려면 프로젝트의 작업 메뉴를 열고 **Remove Data**를 선택합니다.

![종료 날짜 필드, 삭제를 되돌릴 수 없다는 경고, Remove Data 버튼이 있는 Projects 페이지의 Remove Data 대화 상자](../../../phoenix/img/assets_images_phoenix-docs-images_settings_project-remove-data-dialog-2026-12.webp)

*날짜를 선택합니다. 지정한 날짜보다 오래된 트레이스가 삭제됩니다.*

<br></br>

특정 트레이스를 삭제하려면 프로젝트의 **Traces** 탭이나 **Spans** 탭에서 해당 행을 선택합니다. 그런 다음 나타나는 도구 모음에서 삭제(휴지통) 버튼을 선택합니다.

## 에이전트 세션 보존

[PXI 에이전트](../pxi.md)와의 대화는 트레이스와는 별개의 데이터이며 자체 보존 설정이 있습니다. 여기서 말하는 것은 에이전트 채팅이며, 위에서 설명한 트레이스 세션이 아닙니다. 트레이스와 달리 Phoenix는 기본적으로 채팅을 영원히 보관하지 않습니다. 오래된 채팅이 쌓이지 않도록 이동 기간을 두고 보관합니다.

- **유휴 상태의 저장된 채팅**은 활동이 없는 상태로 **30일**이 지나면 삭제됩니다.
- **사용자마다** Phoenix는 가장 최근에 업데이트된 채팅 **30**개를 보관하고 나머지는 제거합니다.
- **임시 채팅**, 즉 사용자가 임시로 표시한 채팅은 이력에 저장되지 않으며 마지막 활동 후 **24시간**이 지나면 삭제됩니다.

백그라운드 정리 작업이 약 한 시간에 한 번 이 한도를 적용합니다. 저장된 채팅의 두 한도는 모두 관리자가 **Settings → Assistant**에서 설정합니다. 유휴 기간과 사용자별 한도를 높이거나 낮출 수 있고, 둘 중 하나를 `0`으로 설정하면 그 한도를 끄고 채팅을 무기한 보관합니다. 임시 채팅의 24시간 기간은 고정되어 있으며 설정할 수 없습니다.

채팅이 보존 한도에 따라 만료되든, 관리자가 어시스턴트 세션 카드에서 제거하든, 사용자가 직접 삭제하든 채팅 삭제는 영구적입니다.

## 자주 묻는 질문

### 트레이스를 삭제한 뒤에 저장 공간 사용량이 줄지 않는 이유는 무엇인가요?

Phoenix에서 트레이스를 삭제해도 Settings 페이지의 사용량 메트릭에는 확보된 공간이 바로 반영되지 않습니다. PostgreSQL은 삭제된 행의 디스크 공간을 즉시 회수하지 않고, **배큠(vacuuming)**이라는 과정으로 정리하도록 표시하기 때문입니다. PostgreSQL의 autovacuum 데몬이 시간이 지나면서 이를 자동으로 처리합니다. 자세한 내용은 [PostgreSQL의 정기 배큠 문서](https://www.postgresql.org/docs/current/routine-vacuuming.html)를 참고하세요.

## 다음 단계

- [프로젝트](../tracing/llm-traces/projects.md): **Config** 탭에서 프로젝트의 보존 정책을 설정합니다.
