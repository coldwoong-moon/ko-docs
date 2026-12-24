<!-- 원문: https://docs.docker.com/sandboxes-cli/configuration/credentials/secret-sources/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 호스트의 자격 증명 사용하기

자격 증명이 이미 셸 환경에 있다면 값을 로컬 시크릿 저장소로 가져옵니다. 프록시에 필요할 때 호스트 도구에서 값을 가져오려면 동적 소스를 구성합니다.

## 환경 변수에서 가져오기

`sbx secret import`를 사용하여 셸 환경의 자격 증명을 로컬 시크릿 저장소에 저장합니다. CLI는 서비스마다 표시된 순서에서 비어 있지 않은 첫 번째 변수를 사용하고 가져오기를 확인하도록 요청합니다.

| 서비스 | 환경 변수 |
| --- | --- |
| `anthropic` | `ANTHROPIC_API_KEY` |
| `copilot` | `COPILOT_GITHUB_TOKEN` |
| `cursor` | `CURSOR_API_KEY` |
| `devin` | None. [Sign in to Devin inside the sandbox](../../agents/devin.md#authentication)하세요. |
| `droid` | `FACTORY_API_KEY` |
| `github` | `GH_TOKEN`, `GITHUB_TOKEN` |
| `google` | `GOOGLE_API_KEY`, `GOOGLE_GENERATIVE_AI_API_KEY` |
| `groq` | `GROQ_API_KEY` |
| `mistral` | `MISTRAL_API_KEY` |
| `nebius` | `NEBIUS_API_KEY` |
| `openai` | `OPENAI_API_KEY` |
| `openrouter` | `OPENROUTER_API_KEY` |
| `xai` | `XAI_API_KEY` |

```console
$ sbx secret import
```

단일 서비스를 가져오려면 다음과 같이 합니다.

```console
$ sbx secret import openai
```

확인 없이 모두 가져오려면 `--all`을 전달하고(새 항목만 해당하며 기존 항목은 바뀌지 않음), 기존 항목을 덮어쓰려면 `--force`를 전달합니다.

```console
$ sbx secret import --all
$ sbx secret import openai --force
```

아무것도 기록하지 않고 가져올 항목을 미리 보려면 `--dry-run`을 전달합니다. 이후 `sbx secret ls`를 실행해 저장된 항목을 확인하세요. CI에서 자격 증명을 설정하는 방법은 [CI와 헤드리스 사용](../../workflows/automation.md)을 참고하세요.

## 동적 시크릿 소스 사용하기

동적 시크릿 소스를 사용하면 프록시에 자격 증명이 필요할 때 `sbx`가 인증된 호스트 도구에서 가져올 수 있습니다. 시크릿 저장소에는 자격 증명 값 대신 참조나 명령이 들어 있습니다. 값 확인과 캐싱은 호스트에서 이루어지며, 샌드박스는 여전히 프록시가 관리하는 자리표시자만 받습니다.

제공자 설정은 [1Password](../../workflows/authentication.md#source-credentials-from-1password)와 [AWS Secrets Manager](../../workflows/authentication.md#source-credentials-from-aws-secrets-manager)를 참고하세요. 1Password 시크릿 참조나 AWS Secrets Manager ARN에는 `--ref`를 사용합니다.

```console
$ sbx secret set anthropic --ref 'op://Work/Anthropic/credential'
$ sbx secret set openai \
    --ref 'arn:aws:secretsmanager:us-west-2:123456789012:secret:openai-api-key'
```

해당하는 `op` 또는 `aws` CLI가 호스트에 설치되고 인증되어 있어야 하며, 설치 디렉터리가 호스트의 `PATH`에 절대 경로로 나열되어 있어야 합니다. 기본 제공 참조 제공자는 비어 있거나 상대 경로인 `PATH` 항목을 무시합니다.

참조를 확인할 때마다 프로젝트 디렉터리 밖에 있는 호스트의 새 임시 디렉터리에서 제공자 CLI를 실행합니다. 제공자 구성 파일을 지정할 때는 절대 경로를 사용하세요. asdf나 mise 같은 버전 관리자를 사용한다면 프로젝트 전용 선택에 의존하지 말고 제공자 버전을 전역으로 구성하세요. 제공자 도구와 그 의존성, 호스트의 임시 디렉터리는 쓰기 가능한 샌드박스 마운트 밖에 두세요.

!!! note "Note"

    특정 1Password 계정이나 AWS 프로필로 참조를 확인하려면 `sbx secret set`을 실행할 때 `OP_ACCOUNT` 또는 `AWS_PROFILE`을 설정합니다. `sbx`는 시크릿을 확인할 때마다 해당 계정이나 프로필을 사용합니다. 두 변수 모두 설정되어 있지 않으면 제공자 CLI가 자체 기본값을 사용합니다.

시크릿을 표준 출력으로 출력하는 다른 호스트 도구에는 `--command`를 사용합니다.

```console
$ sbx secret set github --command 'gh auth token'
```

`sbx`는 호스트 셸을 통해 명령을 실행하고 출력의 앞뒤 공백을 제거합니다. 명령 텍스트는 저장되어 데몬이 다시 실행합니다. 텍스트가 셸 기록과 프로세스 목록에 나타날 수 있으므로 명령에 시크릿을 직접 넣지 마세요.

시크릿 명령은 검증과 새로 고침 중에 호스트의 새 임시 디렉터리에서 실행됩니다. `./credential-helper` 같은 상대 경로는 그 임시 디렉터리를 기준으로 해석됩니다. 이는 `sbx secret set --command`와 `sbx secret set-custom --command` 모두에 적용됩니다.

도우미와 도우미가 로드하는 코드 및 구성은 쓰기 가능한 샌드박스 마운트 밖에 저장하세요. 도우미는 호스트의 `PATH`에 있는 절대 디렉터리에서 이름으로 실행하거나, 절대 경로를 사용하거나, 명령에서 도우미의 비공개 디렉터리로 명시적으로 이동해 실행합니다. 호스트의 임시 디렉터리도 쓰기 가능한 샌드박스 마운트 밖에 두세요.

기본적으로 `sbx`는 소스를 등록할 때 검증하고, 리졸버의 표준 오류를 노출하지 않으면서 오류를 보고합니다. 등록 중에 확인할 수 없는 소스를 저장하려면 `--no-verify`를 사용합니다. 초기 검증 실패의 문제를 해결하려면 `--show-error`를 사용합니다. 제공자의 오류 출력에는 민감한 정보가 들어 있을 수 있습니다. `--show-error`는 `--no-verify`와 함께 사용할 수 없습니다.

확인된 서비스 시크릿은 기본적으로 55분 동안 캐시됩니다. 캐시 기간을 바꾸려면 `--refresh <duration>`을 사용합니다. 캐시하지 않고 자격 증명을 사용할 때마다 소스를 확인하려면 `--refresh on-demand`를 전달합니다.

```console
$ sbx secret set anthropic \
    --ref 'op://Work/Anthropic/credential' \
    --refresh 30m
$ sbx secret set github --command 'gh auth token' --refresh on-demand
```

`--ref`와 `--command`는 함께 사용할 수 없습니다. `--token`, `--oauth`, `--registry`와도 조합할 수 없습니다.

클라우드 샌드박스에서 호스트 명령이나 볼트 참조를 사용하려면 [환경 파일](../environment-files.md#secrets)에서 `snapshot: true`로 호스트 명령이나 볼트 참조를 한 번 확인하고 그 결과를 리터럴 클라우드 시크릿으로 업로드할 수 있습니다.
