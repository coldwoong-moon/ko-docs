<!-- 원문: https://docs.docker.com/sandboxes-web/guides/local-handoff/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 로컬 작업을 클라우드에서 이어가기

로컬에서 예제 검토를 준비한 다음, 컴퓨터의 연결이 끊긴 동안 에이전트가 클라우드에서 작업을 마치게 합니다. 어느 샌드박스든 제거하기 전에 보고서를 가져오세요.

샌드박스와 함께 이동하는 항목과 컴퓨터에 남는 항목은 [로컬과 클라우드 간에 샌드박스 이동하기](../../sandboxes/local-handoff.md)를 참고하세요.

## 시작하기 전에

[`sbx`와 지원되는 로컬 런타임](../../sandboxes-cli/install.md)을 설치합니다. CLI 버전 0.45.0 이상과, 활성 상태의 [클라우드 샌드박스 구독](../signup.md#activate-cloud-access)이 있는 개인 Docker 계정을 사용하세요. 이 검토에서는 두 환경 모두에서 Claude Code용 Anthropic API 키를 사용합니다.

이 실습에서는 종량제 클라우드 샌드박스를 만듭니다. 연결이 끊긴 상태에서도 대상 샌드박스가 실행되는 동안에는 컴퓨팅 요금이 계속 발생합니다. 추론 비용은 Anthropic이 별도로 청구합니다. 공개 예제에는 GitHub 토큰이 필요하지 않습니다. 키가 파일 시스템 스냅샷에 포함되지 않도록 관리형 자격 증명 저장소를 사용하세요.

```console
$ sbx login
$ sbx --cloud diagnose
$ sbx secret set anthropic
$ sbx --cloud secret set anthropic
```

로컬 시크릿 저장소와 클라우드 시크릿 저장소는 서로 분리되어 있습니다. [시크릿 저장하기](../../sandboxes-cli/configuration/credentials/index.md#store-a-secret)를 참고하세요.

## 로컬 샌드박스 안에 파일 준비하기

작업 공간 인수 없이 로컬 샌드박스를 만든 다음, 샌드박스 안에서 프로젝트를 클론합니다. 이렇게 하면 저장소가 이동할 파일 시스템에 놓입니다. 컴퓨터에서 마운트한 디렉터리와 클론 모드 볼륨은 이동에서 제외됩니다.

```console
$ sbx create --name handoff-local --cpus 2 --memory 4g claude
$ sbx policy allow network github.com:443 --sandbox handoff-local
$ sbx exec handoff-local git clone https://github.com/docker/welcome-to-docker.git /home/agent/workspace/project
$ sbx run --name handoff-local
```

이동 작업은 샌드박스 파일 시스템을 복사합니다. 클라우드에서는 새 에이전트 프로세스를 시작하게 되므로, 클라우드 에이전트가 읽을 수 있는 파일에 남은 작업을 적어 두도록 로컬 에이전트에 요청하세요.

```text
Read /home/agent/workspace/project. Don't modify it or install dependencies.
Record the full git HEAD revision and confirm the working tree is clean.
Write /home/agent/workspace/HANDOFF.md with that baseline, the project path,
and this remaining task:
Review package.json and the Dockerfile. Explain the build and startup commands,
identify the application's listening port, and recommend one small improvement
with a source path and reason. Don't modify the application or install anything.
Save the review to /home/agent/workspace/review.md. Include the baseline revision,
files read, and limitations. Don't claim to have run the application.
Don't start this review yet.
```

준비가 끝나면 로컬 에이전트를 종료합니다. 샌드박스를 이동하기 전에 대화형 로그인 중에 저장된 자격 증명 파일을 모두 제거하세요. 이 파일들은 스냅샷에 포함됩니다. 관리형 시크릿은 시크릿 저장소에 그대로 남습니다.

## 파일 시스템 이동하기

클라우드 샌드박스는 로컬 샌드박스와 같은 플랫폼을 사용합니다. 클라우드 계정이 해당 플랫폼을 지원하는지 확인한 다음, 컴퓨터에서 이동을 실행합니다.

```console
$ sbx move handoff-local --to cloud --ttl 2h --on-timeout stop
```

이동 작업은 로컬 샌드박스를 중지하고, 파일 시스템을 템플릿으로 캡처한 뒤, 그 템플릿으로 클라우드 샌드박스를 만듭니다. `<CLOUD_ID>` 자리에는 명령이 출력한 클라우드 샌드박스 ID(`sbx_`로 시작)를 사용하세요. 템플릿에는 `HANDOFF.md`가 들어 있으며, 클라우드 샌드박스를 제거한 후에도 계속 사용할 수 있습니다.

`--on-timeout stop` 옵션은 2시간 후에 클라우드 샌드박스를 일시 중지합니다. 샌드박스를 재개해 검토를 마칠 수 있습니다. 대상이 중지와 재개를 지원하지 않으면 이동이 실패합니다.

## 웹 콘솔에서 이어가기

[웹 콘솔](https://sandboxes.docker.com/)을 열고 CLI에 사용한 것과 같은 Docker 계정으로 로그인합니다. **Sandboxes**를 열고 이동 명령이 출력한 ID로 대상을 찾아 선택합니다. 대상의 브라우저 터미널에서 작업을 이어갑니다.

작업을 시작하기 전에 대상의 아키텍처, 컴퓨팅 크기, 만료 시간이 예상과 일치하는지 확인하세요. 클라우드 Anthropic 자격 증명이 설정되어 있는지도 확인합니다. 이 작업에는 게시된 포트가 필요하지 않으므로 의도하지 않은 노출은 모두 제거하세요. [클라우드 네트워크 정책](../../sandboxes-cli/cloud/network-policy.md)이 모델 제공업체를 허용하는지 확인하세요. 로컬 네트워크 규칙은 옮겨지지 않습니다.

클라우드 샌드박스에서 다른 셸을 열고 로컬 에이전트가 작성한 파일을 읽습니다.

```console
$ cat /home/agent/workspace/HANDOFF.md
```

기록된 기준 리비전, 프로젝트 경로, 남은 작업이 표시되어야 합니다. 에이전트의 터미널로 돌아가 다음 프롬프트를 입력해 검토를 이어갑니다.

```text
Read /home/agent/workspace/HANDOFF.md. Confirm the baseline revision and clean
working tree before doing the remaining review. Stop and report a mismatch.
Complete only the recorded task and save /home/agent/workspace/review.md.
```

## 연결을 끊고 결과 가져오기

에이전트가 시작되면 브라우저 탭을 닫아 연결을 끊습니다. 컴퓨터의 연결이 끊긴 동안에도 클라우드 에이전트는 작업을 계속할 수 있습니다. 2시간 타이머가 만료되면 샌드박스를 재개할 때까지 에이전트가 일시 중지됩니다.

콘솔의 **Sandboxes**로 돌아가 대상을 다시 엽니다. 일시 중지된 상태이면 **Restore to connect**를 선택합니다. 재개하면 타이머가 새로 시작됩니다. 브라우저 터미널에서 에이전트의 응답을 검토하세요.

!!! tip "Tip"

    다시 연결한 후 터미널이 멈춘 것처럼 보이면 브라우저 창 크기를 조절해 에이전트 인터페이스가 화면을 다시 그리게 하세요.

보고서가 준비되면 컴퓨터의 터미널로 돌아가 두 파일을 모두 복사합니다.

```console
$ sbx --cloud ttl <CLOUD_ID>
$ sbx --cloud cp <CLOUD_ID>:/home/agent/workspace/review.md ./review.md
$ sbx --cloud cp <CLOUD_ID>:/home/agent/workspace/HANDOFF.md ./HANDOFF.md
```

`review.md`의 로컬 사본을 엽니다. 보고된 리비전을 `HANDOFF.md`와 대조하고, 빌드 및 시작 명령을 소스 파일과 대조하세요. 보고서에는 에이전트가 애플리케이션을 실행하지 않고 코드를 검토했다는 점이 분명히 나와 있어야 합니다.

## 두 샌드박스 정리하기

저장한 파일을 확인한 후 대상, 대상의 템플릿, 로컬 원본을 제거합니다. 먼저 대상을 조사해 기반 템플릿을 확인한 다음 템플릿 목록을 표시합니다. 일반적으로 이름이 `moved-handoff-local-<SUFFIX>`인 일치하는 항목을 찾아 그 ID를 `<TEMPLATE_ID>`로 사용합니다. 이번 이동의 스냅샷만 제거하도록 이 ID를 조사한 샌드박스와 대조하세요.

```console
$ sbx --cloud inspect <CLOUD_ID>
$ sbx --cloud template ls
```

기반 템플릿을 제거하기 전에 클라우드 샌드박스를 삭제합니다.

```console
$ sbx --cloud rm <CLOUD_ID>
$ sbx --cloud template rm <TEMPLATE_ID>
$ sbx rm handoff-local
$ sbx --cloud ls
$ sbx --cloud template ls
$ sbx ls
```

두 샌드박스와 템플릿이 모두 없어졌는지 확인하세요. 템플릿에는 캡처된 파일 시스템이 들어 있으므로, 샌드박스만 제거하면 그 스냅샷은 저장된 채로 남습니다. 제거하면 해당 리소스에만 저장된 파일이 삭제됩니다. 클라우드 대상을 유지하려면 컴퓨팅 요금이 발생하지 않도록 대상을 중지하고 `sbx --cloud ls`로 상태를 확인하세요. 재개한 후에는 만료 시간을 다시 확인하세요. [샌드박스 중지 또는 제거하기](../../sandboxes-cli/cloud/usage.md#stop-or-remove-a-sandbox)를 참고하세요.
