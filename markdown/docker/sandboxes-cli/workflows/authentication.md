<!-- 원문: https://docs.docker.com/sandboxes-cli/workflows/authentication/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 명령줄 도구 인증하기

이 워크플로는 로컬 샌드박스에서 사용할 자격 증명을 호스트에서 확인합니다. 클라우드 시크릿 설정은 [클라우드 에이전트 인증하기](../configuration/credentials/index.md#store-a-secret)를 참고하세요.

에이전트에는 모델 소스와 관계없이 `gh`, `docker`, 시크릿 관리자 같은 도구의 자격 증명이 필요할 수 있습니다. 호스트에서 자격 증명 소스를 구성하면 프록시가 확인된 값을 샌드박스의 일치하는 요청에 주입합니다. 동적 시크릿 소스는 값을 시크릿 저장소에 복사하지 않고 인증된 호스트 CLI에서 가져올 수 있습니다.

시크릿 범위와 변경 사항이 기존 샌드박스에 적용되는 방식은 [시크릿 저장하기](../configuration/credentials/index.md#store-a-secret)를 참고하세요.

## GitHub CLI

GitHub 토큰을 샌드박스 시크릿으로 저장합니다. 프록시가 이를 나가는 요청에 주입하므로 추가 구성 없이 샌드박스 안에서 `gh`가 작동합니다.

```console
$ sbx secret set github --command 'gh auth token'
```

데몬은 호스트에서 `gh auth token`을 실행하고 기본적으로 출력을 55분 동안 캐시합니다. 캐시가 만료되면 명령을 다시 실행하므로 `gh`의 토큰 업데이트를 `sbx`에 직접 복사할 필요가 없습니다. 자격 증명을 사용할 때마다 명령을 실행하려면 `--refresh on-demand`를 사용합니다.

그러면 에이전트가 호스트에서와 똑같이 풀 리퀘스트를 만들고, 이슈를 열고, PR에 댓글을 달고, GitHub API와 상호 작용할 수 있습니다.

```console
# Inside the sandbox
$ gh pr create --title "feat: my feature" --body "..."
$ gh issue list
```

토큰은 샌드박스 안에 일반 텍스트로 저장되지 않습니다.

## Docker 레지스트리

Docker Hub를 사용할 때는 인증이 자동으로 처리되며 `sbx`는 기존 로그인 세션을 재사용합니다. 다른 레지스트리에서는 샌드박스를 만들 때 비공개 [템플릿](../usage.md#load-a-template)과 키트를 풀할 수 있도록 `sbx`의 자격 증명을 구성해야 합니다.

```console
$ gh auth token | sbx secret set --all-sandboxes --registry ghcr.io \
    --username <github-username> --password-stdin
$ echo "$ACR_PASSWORD" | sbx secret set --all-sandboxes \
    --registry myregistry.azurecr.io \
    --username myuser --password-stdin
```

에이전트가 샌드박스 안에서 인증된 `docker pull` 또는 `docker push` 명령을 실행해야 한다면 `-g`나 샌드박스 이름을 추가합니다. 호스트 측 프록시가 자격 증명을 샌드박스에 기록하지 않고 레지스트리 로그인을 처리합니다.

샌드박스 안에서 빌드한 이미지와 컨테이너는 호스트가 아니라 샌드박스의 비공개 Docker 데몬에서 실행됩니다. 샌드박스를 제거하면 함께 삭제됩니다.

레지스트리 자격 증명과 다른 시크릿의 차이점, 레지스트리별 사용자 이름 요구 사항, 전체 샌드박스 범위와 샌드박스별 범위에 관한 내용은 [레지스트리 자격 증명](../configuration/credentials/registry-access.md)을 참고하세요.

## 1Password에서 자격 증명 가져오기

1Password CLI를 설치하고 호스트에서 로그인한 다음 `op://` 참조를 `sbx secret set`에 전달합니다. 시크릿 저장소는 참조를 기록하고, 프록시에 자격 증명이 필요할 때 데몬이 호스트에서 `op read`를 사용합니다.

```console
$ sbx secret set github --ref 'op://Work/GitHub/token'
$ sbx secret set anthropic --ref 'op://Work/Anthropic/credential'
```

실제 값은 호스트에 남아 있고 샌드박스는 프록시가 관리하는 자리표시자를 봅니다. 서비스 시크릿은 기본적으로 55분 동안 캐시됩니다. 자격 증명을 사용할 때마다 1Password에서 값을 가져오려면 새로 고침 정책을 설정합니다.

```console
$ sbx secret set anthropic \
    --ref 'op://Work/Anthropic/credential' \
    --refresh on-demand
```

제공자 설치 및 구성 요구 사항은 [동적 시크릿 소스 사용하기](../configuration/credentials/secret-sources.md#use-a-dynamic-secret-source)를 참고하세요.

## AWS Secrets Manager에서 자격 증명 가져오기

호스트에 AWS CLI를 설치하고 인증한 다음 시크릿의 ARN을 등록합니다. 프록시에 값이 필요하면 데몬이 AWS Secrets Manager를 호출합니다.

```console
$ sbx secret set anthropic \
    --ref 'arn:aws:secretsmanager:us-west-2:123456789012:secret:anthropic-api-key'
```

제공자 설치 및 구성 요구 사항, 새로 고침 정책, 검증 옵션, 사용자 지정 시크릿, 계정이나 프로필 선택은 [동적 시크릿 소스 사용하기](../configuration/credentials/secret-sources.md#use-a-dynamic-secret-source)를 참고하세요.
