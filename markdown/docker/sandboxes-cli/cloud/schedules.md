<!-- 원문: https://docs.docker.com/sandboxes-cli/cloud/schedules/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 일정에 따라 작업 실행하기

`sbx --cloud schedule`을 사용하면 컴퓨터가 오프라인일 때도 cron 일정에 따라 프롬프트나 명령을 실행할 수 있습니다. 각 샌드박스가 유지되는 기간과 결과를 보관할 위치는 [예약 실행](../../sandboxes/lifecycle.md#scheduled-runs)을 참고하세요.

CI 시스템이 트리거하는 작업은 [CI 및 헤드리스 사용](../workflows/automation.md)을 참고하세요. 파일로 구성하는 대화형 세션은 [클라우드 환경 파일](environment-files.md)을 참고하세요.

## 일정 만들기

Docker 계정에 예약 기능이 활성화된 [클라우드 샌드박스 구독](index.md#prerequisites)이 필요합니다. CLI가 `sbx --cloud schedule --help`를 인식하는지 확인한 다음 `sbx login`으로 로그인하여 무인 실행을 승인하세요. 자격 증명 수명과 로그인 요구 사항은 [일정 자격 증명 갱신하기](#renew-schedule-credentials)를 참고하세요.

`claude` 같은 게시된 키트나 `oci://` 참조를 선택하세요. 로컬 키트 경로와 `git+` 참조는 지원되지 않습니다. 키트에는 작업에 필요한 도구가 포함되어 있어야 하고, 대화형 입력 없이 프롬프트나 명령을 받을 수 있어야 합니다. v3 기능(capability) 구성이 `kit.env`를 읽는 키트는 예약할 수 없습니다. 이러한 키트는 대신 `sbx --cloud run <KIT>`으로 직접 실행하세요.

아래의 주간 검토는 Anthropic API 키로 Claude Code를 실행하고 GitHub REST API를 사용하여 이슈를 읽고 댓글을 게시합니다. 일정을 만들기 전에 두 자격 증명을 모두 [클라우드 시크릿 저장소](../configuration/credentials/index.md#store-a-secret)에 저장하세요.

```console
$ sbx --cloud secret set anthropic
$ sbx --cloud secret set github
```

다음 일정은 주간 요약을 GitHub 추적 이슈에 게시하므로 샌드박스가 삭제되어도 출력이 남습니다. 저장소와 이슈 자리표시자를 자신이 제어하는 대상으로 바꾸세요. `--enabled=false`는 [작업을 테스트](#test-a-schedule)할 때까지 반복 실행을 일시 중지 상태로 유지합니다.

```console
$ sbx --cloud schedule create claude \
    --name weekly-issue-summary \
    --cron '0 9 * * 1' \
    --timezone Etc/UTC \
    --enabled=false \
    --max-run-duration 1h \
    --workdir /home/agent \
    --env 'REPOSITORY=<OWNER>/<REPOSITORY>' \
    --env 'TRACKING_ISSUE=<ISSUE_NUMBER>' \
    --allow-network api.github.com:443 \
    --prompt 'Use the GitHub REST API to summarize up to ten open issues in REPOSITORY, excluding pull requests and TRACKING_ISSUE. Post their titles and links as one comment on TRACKING_ISSUE. Skip duplicate summaries. Stop on API errors. Do not modify code or other issues, or ask for input.'
```

반환된 일정 ID를 보관하세요. 명령은 일정 이름이 아니라 ID를 받습니다. 에이전트 작업에는 `--prompt`를, 셸 명령에는 `--command`를 사용하며 둘 중 정확히 하나만 전달하세요.

### 실행 주기 설정하기

`--cron`은 따옴표로 묶은 5개 필드 표현식(분, 시, 일, 월, 요일)을 받습니다. 예를 들어 `'0 9 * * 1'`은 매주 월요일 09:00에 실행됩니다. `--timezone`을 `Etc/UTC` 같은 IANA 시간대로 명시적으로 설정하세요.

### 각 실행 구성하기

| 설정 | 동작 |
| --- | --- |
| `--max-run-duration` | 실행 시간 제한으로, 최소 `1h`입니다. 기본값은 `1h`입니다. `--ttl` 대신 사용합니다. |
| `--cpus`, `--memory` | 키트의 리소스 기본값을 재정의합니다. |
| `--workdir`, `-w` | 작업이 실행되는 샌드박스의 디렉터리입니다. `--working-dir`은 별칭입니다. 디렉터리가 존재해야 합니다. 호스트 프로젝트를 업로드하지는 않습니다. |
| `--env KEY=VALUE` | 작업 매개변수를 설정합니다. 값이 없는 `--env KEY`는 거부됩니다. 자격 증명은 시크릿 저장소에 저장하세요. |
| `--allow-network` | 작업에 필요한 대상을 선언합니다. [클라우드 네트워크 정책](network-policy.md)을 참고하고 서비스 접근을 테스트하세요. |
| `--static-mcp` | 각 실행에 사용할 원격 서버를 Docker MCP Catalog에서 선택합니다. 카탈로그 ID를 쉼표로 구분하여 전달하거나 플래그를 반복하세요. [CLI로 MCP 도구 사용하기](../mcp-gateway.md#quick-start)를 참고하세요. |

각 실행은 호스트 작업 공간 없이 시작합니다. 작업이 외부 서비스에서 입력을 가져오게 하세요. 로컬 네트워크 정책이 예약된 샌드박스로 이전된다고 가정하거나, 구성된 규칙이 있다는 것만으로 강제가 입증된다고 가정하지 마세요.

## 일정 테스트하기

수동 실행을 대기열에 추가합니다. 반복 실행이 일시 중지된 동안에도 가능합니다.

```console
$ sbx --cloud schedule run <SCHEDULE_ID>
$ sbx --cloud schedule runs <SCHEDULE_ID>
$ sbx --cloud schedule runs inspect <SCHEDULE_ID> <RUN_ID>
```

`run` 또는 `runs`에서 얻은 실행 ID를 사용하세요. 살펴보기에서는 상태, 실패 이유, 사용 가능한 경우 종료 코드, 시간 정보를 보여 줍니다. 테스트 실행이 끝나면 `TRACKING_ISSUE`에 지정한 GitHub 이슈를 열어 요약과 이슈 링크를 확인하세요. 댓글이 만족스러우면 [반복 실행을 활성화](#enable-or-pause-recurring-runs)하세요.

다른 실행이 활성 상태이면 서비스는 추가 실행을 겹치는 실행으로 처리하여 취소합니다. 활성 실행이 끝날 때까지 기다린 후 다시 시도하세요.

## 일정 목록 표시와 살펴보기

일정의 목록을 표시하고 실행 주기, 상태, 키트, 다음 실행을 살펴봅니다.

```console
$ sbx --cloud schedule ls
$ sbx --cloud schedule inspect <SCHEDULE_ID>
```

## 반복 실행 활성화 또는 일시 중지하기

테스트 실행을 확인한 후 일정을 활성화합니다.

```console
$ sbx --cloud schedule update <SCHEDULE_ID> --enabled=true
```

`--enabled=false`로 반복 실행을 일시 중지합니다.

```console
$ sbx --cloud schedule update <SCHEDULE_ID> --enabled=false
```

## 일정 설정 변경하기

`--name`, `--description`, `--cron`, `--timezone` 또는 `--enabled`를 업데이트하면 저장된 실행 구성이 보존됩니다. 예를 들어 주간 실행을 10:00 UTC로 옮깁니다.

```console
$ sbx --cloud schedule update <SCHEDULE_ID> --cron '0 10 * * 1' --timezone Etc/UTC
```

## 작업 또는 실행 구성 교체하기

키트 인수를 제공하거나 프롬프트, 기간, 환경 변수, 작업 디렉터리 같은 실행 설정을 변경하면 `schedule update`는 이후 실행에 사용되는 저장된 구성을 교체합니다. 변경 사항을 저장된 실행 설정과 병합하지 않습니다. 값 하나만 변경하더라도 `--prompt` 또는 `--command`와 유지하려는 모든 실행 설정을 반복해서 지정하세요. `--name`, `--description`, `--cron`, `--timezone` 또는 `--enabled`만 포함하는 업데이트는 저장된 실행 구성을 보존합니다.

생략한 실행 설정은 네트워크 규칙, 기간, 리소스, 플랫폼, 환경 변수, 작업 디렉터리, `--static-mcp` 서버 선택을 포함하여 재설정됩니다.

예를 들어 다음은 작업을 교체하고 2시간 제한을 설정합니다. 이전에 구성한 환경 변수, 네트워크 규칙, 기타 생략된 실행 설정도 재설정합니다.

```console
$ sbx --cloud schedule update <SCHEDULE_ID> claude \
    --max-run-duration 2h \
    --prompt 'Check the installed tool versions and report them. Do not ask for input.'
```

이슈 요약 작업을 유지하면서 기간을 변경하려면 전체 `create` 명령을 복사하고, `create claude`를 `update <SCHEDULE_ID> claude`로 바꾸고, `--max-run-duration`을 `2h`로 변경하세요. 프롬프트와 다른 모든 실행 플래그는 그대로 두세요. CLI는 재설정에 대해 경고하지만 생략된 설정을 보존하지 않습니다. 구성을 교체하기 전에 반복 실행을 일시 중지하고, 재개하기 전에 테스트하세요.

일정에는 확인된 키트와 선택된 계정 시크릿 이름이 저장됩니다. 게시된 키트 변경 사항이나 추가된 자격 증명을 반영하려면 실행 구성을 교체하세요. 키트 인수 없이 교체하면 기존 키트 참조를 다시 확인합니다. 일정 설정만 변경하면 키트나 시크릿이 새로 고쳐지지 않습니다.

CLI는 여러 키트, 정책 ID, 샌드박스 환경 또는 저장된 프로세스 사용자를 담고 있는 실행 구성의 교체를 거부합니다. CLI 플래그로는 이러한 설정을 보존할 수 없기 때문입니다. 이러한 구성을 업데이트하려면 일정 API를 사용하세요. 이름, 설명, 실행 주기, 시간대, 활성화 상태는 여전히 CLI로 변경할 수 있습니다.

## 일정 자격 증명 갱신하기

계정에 예약 기능이 활성화되어 있으면 대화형 `sbx login`이 일정 자격 증명을 등록합니다. 이 자격 증명은 90일 후에 만료됩니다. 갱신하려면 대화형으로 다시 로그인하세요. `--password-stdin`을 사용한 PAT 로그인은 이 자격 증명을 등록하지 않습니다.

로그인에 성공하더라도 `schedule credential exchange failed`가 보고될 수 있습니다. 일정에 의존하기 전에 이 경고를 해결하고 실행을 테스트하세요.

## 실패한 실행 복구하기

실행의 실패 이유와 종료 코드를 살펴보고 외부 결과를 확인하세요. Docker 자격 증명이 만료되었다면 `sbx login`을 다시 실행하세요. 인증이나 연결에 실패했다면 에이전트 자격 증명과 서비스 접근을 확인하세요. 시크릿을 추가하거나 키트를 변경했다면 필요한 모든 설정을 지정하여 [실행 구성을 교체](#replace-the-task-or-run-configuration)하세요. 반복 실행을 재개하기 전에 다시 테스트하세요.

## 일정 제거하기

```console
$ sbx --cloud schedule rm <SCHEDULE_ID>
```

제거할 때 확인을 요청합니다. `--force`는 프롬프트를 건너뜁니다. 일정을 제거하면 이후 실행은 방지되지만 활성 실행의 샌드박스가 즉시 삭제되지는 않습니다. 활성 샌드박스는 타임아웃까지 남아 있을 수 있습니다.
