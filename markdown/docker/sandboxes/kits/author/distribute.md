<!-- 원문: https://docs.docker.com/sandboxes/kits/author/distribute/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 키트 빌드 및 배포하기

**제공 상태:** 얼리 액세스

[키트를 작성](index.md)했다면 이미지를 레지스트리에 게시하거나 소스를 Git에 게시해 공유하세요. 팀원에게 바로 시작할 수 있는 참조가 필요하거나 팀원이 [키트의 서명을 검증](#sign-and-verify-kits)해야 한다면 이미지를 게시하세요. 팀원이 CLI로 빌드하기를 원한다면 소스를 공유하세요. 키트에 서명하려면 이미지로 게시해야 합니다.

## 이미지 게시하기

팀원이 웹 콘솔에서 키트를 시작한다면 워크로드 키트를 게시하고 공개 기본 이미지를 사용하세요. 키트 저장소와 기본 이미지가 모두 공개되어 있어야 합니다. 믹스인을 포함하려면 [워크로드 세트](kit-sets.md)를 게시하세요. 키트에 포함할 의존성을 결정하기 전에 [콘솔 키트 크기 제한](../../../sandboxes-web/kits.md#kit-size-limits)을 확인하세요.

Docker Buildx를 사용해 키트를 OCI 이미지로 빌드하고 게시합니다. YAML 디스크립터를 `-f`로 전달하고 소스 디렉터리를 빌드 컨텍스트로 전달하세요.

```console
$ docker login
$ docker buildx build ./my-kit -f ./my-kit/my-kit.yaml \
    -t docker.io/<NAMESPACE>/my-kit:1.0.0 --push
```

`<NAMESPACE>`를 푸시할 수 있는 Docker Hub 네임스페이스로 바꾸세요. Buildx는 `docker login` 자격 증명을 사용해 이미지를 푸시합니다. 팀원에게 버전 태그를 포함해 푸시한 전체 참조를 알려 주세요. 워크로드의 경우 팀원은 [CLI로 그 참조를 실행](../../../sandboxes-cli/use-kits.md#run-a-kit)하거나 [콘솔에 공개 참조를 입력](../../../sandboxes-web/kits.md#run-a-kit-by-reference)할 수 있습니다.

레지스트리 참조로 실행하기 전에 이미지를 푸시하세요. `sbx`는 게시된 이미지를 풀합니다. 호스트의 Docker 이미지 저장소(image store)에만 저장된 이미지는 사용할 수 없습니다. 개발 중에는 대신 로컬 소스 디렉터리를 `sbx`에 전달할 수 있습니다. 비공개 이미지의 경우 로컬 샌드박스에서 풀할 수 있도록 [레지스트리 자격 증명](../../../sandboxes-cli/configuration/credentials/registry-access.md)을 구성하세요.

v3 키트에는 Buildx를 사용하세요. `sbx kit pack`, `push`, `pull` 명령은 v1 및 v2 키트용입니다.

### 두 Linux 아키텍처 모두 지원하기

서로 다른 머신을 사용하는 사람들과 키트를 공유하려면 지원되는 두 Linux 아키텍처용으로 모두 빌드합니다.

```console
$ docker buildx build ./my-kit -f ./my-kit/my-kit.yaml \
    --platform linux/amd64,linux/arm64 \
    -t docker.io/<NAMESPACE>/my-kit:1.0.0 --push
```

## 키트 세트 게시하기

세트도 같은 Buildx 명령으로 게시하며, YAML 디스크립터를 `-f`로 전달합니다. 빌드는 `kits:`에 나열된 게시된 이미지를 가져오고, 선언이 서로 호환되는지 확인하고, 파일과 설정을 하나의 이미지로 결합합니다. 전체 예제는 [키트 세트 구성하기](kit-sets.md)를 참고하세요.

결과물은 바로 사용할 수 있는 워크로드 또는 믹스인 이미지입니다. 이 이미지에는 빌드에 사용된 정확한 이미지를 식별하는 각 구성 요소의 매니페스트 다이제스트가 기록됩니다. 구성 요소의 태그를 업데이트해도 게시된 세트는 바뀌지 않습니다. 업데이트를 공유하려면 세트를 다시 빌드하고 다른 버전을 게시하세요. 다시 빌드할 때 같은 구성 요소 이미지를 사용하려면 `kits:`의 각 `ref` 옆에 `digest`를 추가하세요.

## Git으로 소스 공유하기

키트의 소스 디렉터리를 Git 저장소에 커밋한 다음 아래 형식의 참조를 공유합니다. `dir`로 키트 디렉터리를, `ref`로 커밋을 선택하세요.

```text
git+https://github.com/<ORG>/<REPOSITORY>.git#ref=<COMMIT>&dir=my-kit
```

누군가 이 참조로 샌드박스를 만들면 `sbx`는 선택한 커밋에서 키트를 빌드합니다.

## 키트 서명 및 검증하기

다른 사람이 누가 서명했는지 검증할 수 있도록 게시된 이미지에 서명합니다.

```console
$ sbx kit sign docker.io/<NAMESPACE>/my-kit:1.0.0
$ sbx kit verify docker.io/<NAMESPACE>/my-kit:1.0.0 \
    --certificate-identity <SIGNER_IDENTITY> \
    --certificate-oidc-issuer <ISSUER_URL>
```

이 명령은 Cosign과 호환되는 Sigstore 서명을 사용합니다. 이 예제는 키 없이 서명하므로 검증하려면 서명자의 인증서 ID와 OpenID Connect 발급자가 필요합니다. 대신 키로 서명하려면 `sign`에 `--key cosign.key`를, `verify`에 `--key cosign.pub`를 전달하세요.

키트를 사용하기 전에 유효한 서명을 요구하려면 [키트 서명 검증하기](../../../sandboxes-cli/use-kits.md#verify-kit-signatures)를 참고하세요.

## 게시된 형식

게시된 키트 이미지에는 키트의 내용과 디스크립터가 모두 들어 있습니다. Docker 이미지 도구로 이를 검사하고 배포할 수 있으며, Docker Sandboxes는 샌드박스를 만들 때 디스크립터를 읽습니다.

샌드박스 안의 `/usr/share/sandbox/kit/<stem>/` 아래에서도 디스크립터를 검사할 수 있습니다. 이미지 어노테이션과 파일 구성은 [게시된 이미지 형식](https://github.com/docker/sandbox-kit-spec/blob/main/docs/spec/SPEC-v3.md#10-the-oci-layout)을 참고하세요.

키트 디스크립터에 선언된 설정과 훅을 적용해 워크로드를 실행하려면 `sbx`를 사용하세요. `docker run`으로 실행하면 이미지 구성만 사용하므로 그러한 설정과 훅이 적용되지 않습니다.
