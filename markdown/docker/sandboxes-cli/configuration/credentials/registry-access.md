<!-- 원문: https://docs.docker.com/sandboxes-cli/configuration/credentials/registry-access/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 로컬 샌드박스에서 비공개 레지스트리에 인증하기

CLI는 로컬 샌드박스에서만 레지스트리 시크릿(`sbx secret set --registry`)을 지원합니다. 비공개 [템플릿](../../usage.md#load-a-template)이나 [키트](../../../sandboxes/kits/index.md)를 풀하려면 레지스트리 시크릿을 사용합니다. 호스트 측 프록시를 통해 이미지를 풀하고 푸시할 수 있는 접근 권한을 샌드박스에 부여할 수도 있습니다.

Docker Hub의 경우 `sbx`는 `sbx login` 세션을 재사용합니다. GitHub Container Registry 같은 다른 레지스트리의 경우 해당 호스트 이름에 대한 자격 증명을 저장하세요.

`--all-sandboxes`를 추가하거나, `--sandbox SANDBOX`를 추가하거나, 둘 다 전달하지 않는 방식으로 범위를 선택합니다.

```text
sbx secret set [--all-sandboxes | --sandbox SANDBOX] --registry HOST
```

- **호스트 전용**(범위 플래그 없음): `sbx`가 샌드박스를 만들 때 템플릿과 키트를 풀하는 데 사용합니다. 자격 증명은 호스트에 남아 있으며 샌드박스 안에서는 사용할 수 없습니다.
- **모든 샌드박스**(`--all-sandboxes`): 호스트 전용과 같으며, 추가로 프록시가 샌드박스의 레지스트리 로그인 요청을 인증합니다. 자격 증명은 호스트에 남아 있으며 샌드박스 파일 시스템에 기록되지 않습니다. 에이전트가 컨테이너 이미지를 빌드하고 게시할 때 사용하세요.
- **샌드박스 범위**(`--sandbox SANDBOX`): 프록시 동작은 `--all-sandboxes`와 같지만 지정한 샌드박스에만 적용됩니다. 샌드박스 하나에만 레지스트리 접근이 필요할 때 사용하세요.

레지스트리 접근 권한은 필요한 샌드박스에만 부여하세요.

## 레지스트리 자격 증명 저장하기

표준 입력으로 토큰을 파이프하고 레지스트리 호스트 이름을 대상으로 지정합니다.

```console
$ gh auth token | sbx secret set --registry ghcr.io --password-stdin
```

사용자 이름이 필요한 레지스트리(예: 관리자 계정을 사용하는 ACR)에는 `--username`을 추가합니다.

```console
$ echo "$ACR_PASSWORD" | sbx secret set \
    --registry myregistry.azurecr.io \
    --username myuser \
    --password-stdin
```

모든 새 샌드박스에서 자격 증명을 사용할 수 있게 하려면 `--all-sandboxes`를 추가합니다.

```console
$ gh auth token | sbx secret set --all-sandboxes --registry ghcr.io --password-stdin
$ sbx run claude
```

모든 샌드박스용 레지스트리 자격 증명은 샌드박스를 만들기 전에 저장하세요. 기존 샌드박스에는 나중에 추가한 모든 샌드박스용 레지스트리 자격 증명이 적용되지 않습니다. 기존 샌드박스에 레지스트리 접근을 추가하려면 대신 샌드박스 범위 자격 증명을 사용하세요.

자격 증명의 범위를 샌드박스 하나로 제한하려면 해당 샌드박스 이름으로 저장합니다.

```console
$ gh auth token | sbx secret set --sandbox my-app --registry ghcr.io --password-stdin
```

Docker Hub의 v2 키트에 대해 `sbx kit pull`과 `sbx kit push`는 `sbx login`의 세션을 사용합니다. 다른 레지스트리의 경우 두 명령 모두 이 자격 증명을 사용합니다. 두 명령은 대체 수단으로 Docker 자격 증명 저장소를 사용하므로 `docker login`의 자격 증명도 작동합니다. v3 키트는 [Docker Buildx로 게시](../../../sandboxes/kits/author/distribute.md#publish-an-image)하며, 이때 `docker login`의 자격 증명을 사용합니다.

## 비공개 레지스트리 인증 엔드포인트 신뢰하기

자체 호스팅 레지스트리가 별도의 호스트를 통해 샌드박스 요청을 인증할 때 `--registry`와 함께 `--registry-auth-endpoint`를 사용합니다. 예를 들어 `registry.example.com`에 있는 자체 호스팅 GitLab 레지스트리는 Registry v2 `WWW-Authenticate: Bearer` 챌린지에서 `https://gitlab.example.com/jwt/auth`를 `realm`으로 알릴 수 있습니다.

특정 샌드박스에 대해 자격 증명을 저장하고 해당 엔드포인트를 신뢰합니다.

```console
$ echo "$GITLAB_PAT" | sbx secret set --sandbox my-app \
    --registry registry.example.com \
    --username "$GITLAB_USER" \
    --registry-auth-endpoint https://gitlab.example.com/jwt/auth \
    --password-stdin
```

예시 호스트를 자신의 레지스트리 및 인증 호스트로 바꾸고, `GITLAB_USER`와 `GITLAB_PAT`를 GitLab 사용자 이름과 개인 액세스 토큰으로 설정하세요.

이렇게 하면 프록시가 저장된 레지스트리 자격 증명을 `https://gitlab.example.com/jwt/auth`로 보내 레지스트리 토큰으로 교환할 수 있습니다. 알려진 realm은 HTTPS를 사용해야 하며 구성된 호스트 및 경로와 정확히 일치해야 합니다. `/jwt/auth/`를 포함한 해당 호스트의 다른 경로는 포함되지 않습니다. 엔드포인트 URL에는 자격 증명, 쿼리 문자열, 프래그먼트가 들어 있으면 안 됩니다. 토큰 요청에는 여전히 `service`, `scope` 같은 프로토콜 매개변수가 포함될 수 있습니다.

이 플래그가 없으면 프록시는 레지스트리 자체 호스트의 인증 엔드포인트와, Docker Hub의 인증 호스트 같은 기본 제공 레지스트리 관계를 허용합니다. 다른 인증 호스트는 명시적으로 구성해야 합니다.

## 레지스트리 자격 증명 제거하기

레지스트리의 호스트 전용 항목과 모든 샌드박스용 항목을 모두 제거합니다.

```console
$ sbx secret rm --registry ghcr.io -f
```

호스트 전용 자격 증명은 그대로 두고 모든 샌드박스용 항목만 제거하려면 `--all-sandboxes`를 전달합니다.

```console
$ sbx secret rm --all-sandboxes --registry ghcr.io -f
```

샌드박스 범위 자격 증명을 제거하려면 샌드박스 이름을 전달합니다.

```console
$ sbx secret rm --sandbox my-sandbox --registry ghcr.io -f
```
