<!-- 원문: https://docs.docker.com/sandboxes-cli/cloud/environment-files/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 환경 파일로 클라우드 샌드박스에서 프로젝트 작업하기

프로젝트의 환경 파일을 사용하여 같은 에이전트를 클라우드 샌드박스에서 실행할 수 있습니다. 샌드박스에는 자체 파일 시스템이 있으므로 프로젝트의 사본에서 작업하고 에이전트의 변경 사항을 가져와 검토할 수 있습니다.

## 환경 준비하기

[클라우드 샌드박스 구독](index.md#prerequisites)이 있는 Docker 계정으로 CLI에 로그인하세요. 클라우드 컴퓨팅 요금이 적용됩니다. [환경 파일 예제](../configuration/environment-files.md#start-an-environment)를 사용하거나 자신의 프로젝트 파일을 조정하세요. 아래 명령은 `sbxenv.yaml`과 프로젝트 디렉터리 `web-app/`이 있는 디렉터리에서 실행합니다. 예제에서는 `name: web-app`과 `agent: claude`를 사용합니다. 로컬 작업 공간과 포트 설정은 `local.yaml`에 두고 클라우드 명령에서는 이 파일을 생략하세요.

[에이전트의 모델 접근](../start.md#choose-a-model-source)을 구성하세요. 예를 들어 자신의 Anthropic API 키를 사용하려면 생성하기 전에 클라우드 시크릿 저장소에 저장하세요.

```console
$ sbx --cloud secret set anthropic
```

샌드박스에서 GitHub로 커밋을 푸시할 계획이라면 저장소에 대한 쓰기 권한이 있는 토큰도 설정하세요. 토큰의 범위를 파일에 있는 이름으로 지정합니다.

```console
$ sbx --cloud secret set github --sandbox web-app
```

환경은 생성 시점에 클라우드 자격 증명을 선택합니다. 나중에 푸시하기로 결정하더라도 작업을 다시 복사해 와서 로컬 체크아웃에서 푸시할 수 있습니다.

## 샌드박스를 만들고 프로젝트 추가하기

상속된 자격 증명을 포함하여 계획을 검토한 다음 연결하지 않고 샌드박스를 만드세요. 이 예제에서는 수명을 2시간으로 설정하고 끝나면 삭제하도록 합니다. 더 긴 시간이 필요하면 [다른 타임아웃을 선택](lifetimes.md#set-a-deadline)하세요.

```console
$ sbx --cloud env plan sbxenv.yaml
$ sbx --cloud env create --ttl 2h --on-timeout delete sbxenv.yaml
```

복사하기 전에 `web-app/`의 내용을 검토하세요. 업로드에는 커밋되지 않은 변경 사항과 `.env` 같은 무시된 파일이 포함됩니다. 디렉터리에 제외하려는 시크릿, 의존성 또는 빌드 출력이 있으면 필요한 파일만 스테이징 디렉터리에 복사하고 그 디렉터리를 업로드하세요.

```console
$ sbx --cloud cp ./web-app web-app:/home/agent/workspace/web-app
```

프로젝트가 표시된 경로에 놓이도록 아직 존재하지 않는 대상을 사용하세요. 복사는 일회성 전송입니다. 디렉터리 업로드는 기본적으로 심볼릭 링크를 건너뛰고 빈 디렉터리를 제외합니다. 복사 옵션은 [파일 전송하기](usage.md#transfer-files)를 참고하세요.

Git 워크플로에서는 샌드박스 안에서 저장소를 클론할 수도 있습니다. 특정 커밋을 클론하면 기여자들이 같은 출발점에서 시작할 수 있습니다. 에이전트가 접근해야 하는 호스트에 대해 [네트워크 정책](network-policy.md)을 확인하세요.

## 에이전트로 작업하기

환경에 연결합니다.

```console
$ sbx --cloud env run sbxenv.yaml
```

예를 들어 에이전트에 `/home/agent/workspace/web-app`에서 작업하면서 프로젝트의 의존성을 설치하고 테스트를 실행하도록 요청하세요. `Ctrl+\`를 눌러 분리하고 같은 명령을 실행하여 다시 연결합니다. 다시 연결할 때는 타임아웃 플래그를 생략하세요. [시작 명령을 재정의](../configuration/environment-files.md#set-the-launch-command)하면 `run`이 새 세션을 시작합니다.

터미널에서 복사된 Git 작업 트리를 살펴볼 수도 있습니다.

```console
$ sbx --cloud env exec sbxenv.yaml -- \
    git -C /home/agent/workspace/web-app diff --stat
```

## 작업 결과를 가져오고 정리하기

샌드박스가 만료되기 전에 프로젝트를 다시 복사해 오세요. 원래 체크아웃과 나란히 결과를 검토할 수 있도록 새 로컬 디렉터리를 선택합니다.

```console
$ sbx --cloud cp web-app:/home/agent/workspace/web-app ./web-app-result
```

### 대신 변경 사항을 GitHub에 푸시하기

GitHub 토큰을 구성했다면 에이전트가 클론한 저장소나 `.git` 기록이 포함된 복사된 작업 트리에서 푸시할 수 있습니다. 토큰으로 쓸 수 있는 HTTPS 원격 저장소를 사용하세요. 예를 들어 에이전트에 `cloud-fixes`라는 브랜치에 변경 사항을 커밋하고 그 브랜치를 `origin`으로 푸시하도록 요청하세요. 로컬 체크아웃에서 검토할 브랜치를 가져옵니다.

```console
$ git -C web-app fetch origin
$ git -C web-app switch --track origin/cloud-fixes
```

### 환경 제거하기

파일이나 커밋을 가져온 후 제거 명령을 실행하고, 승인하기 전에 삭제 계획을 검토하세요.

```console
$ sbx --cloud env rm sbxenv.yaml
```

## 초기 업로드 자동화하기

클라우드 실행을 반복한다면 복사 명령을 `sbxenv.yaml`과 나란히 `upload.yaml`이라는 두 번째 파일에 넣으세요. `postCreate` 명령은 생성 후 에이전트가 연결되기 전에 컴퓨터에서 실행됩니다.

```yaml
lifecycle:
  postCreate:
    - name: Upload project
      command: sbx --cloud cp ./web-app "$SBX_SANDBOX_NAME:/home/agent/workspace/web-app"
```

새 환경에서는 처음부터 두 파일을 모두 전달하세요.

```console
$ sbx --cloud env run --ttl 2h --on-timeout delete sbxenv.yaml upload.yaml
```

업로드는 첫 번째 파일의 디렉터리를 기준으로 `web-app/`을 읽습니다. 수동 복사와 같은 파일 선택 규칙이 적용됩니다. 다시 연결할 때는 업로드를 건너뛰므로 에이전트의 작업이 그대로 유지됩니다.

```console
$ sbx --cloud env run sbxenv.yaml upload.yaml
```

업로드가 실패해도 샌드박스는 존재합니다. 복사를 수동으로 완료하거나, 필요한 작업을 가져온 다음 `sbx --cloud env rm sbxenv.yaml upload.yaml`로 환경을 제거하세요. 작업 디렉터리, 훅 실행 시점, 호스트 명령에서 사용할 수 있는 변수는 [수명 주기 명령](../configuration/environment-files.md#lifecycle)을 참고하세요.
