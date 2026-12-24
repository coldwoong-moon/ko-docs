<!-- 원문: https://docs.docker.com/dhi/explore/security-concepts/digests/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 이미지 다이제스트

## Docker 이미지 다이제스트란 무엇인가요?

Docker 이미지 다이제스트는 Docker 이미지의 내용을 나타내는 고유한 암호화 식별자(SHA-256 해시)입니다. 재사용하거나 변경할 수 있는 태그와 달리, 다이제스트는 변경할 수 없으며 매번 정확히 같은 이미지를 풀하도록 보장합니다. 이를 통해 서로 다른 환경과 배포에서 일관성이 보장됩니다.

예를 들어 `nginx:latest` 이미지의 다이제스트는 다음과 같은 형태일 수 있습니다.

```text
sha256:94a00394bc5a8ef503fb59db0a7d0ae9e1110866e8aee8ba40cd864cea69ea1a
```

이 다이제스트는 `nginx:latest` 이미지의 특정 버전을 고유하게 식별하며, 이미지 내용이 변경되면 다이제스트도 달라지도록 보장합니다.

## 이미지 다이제스트는 왜 중요한가요?

태그 대신 이미지 다이제스트를 사용하면 다음과 같은 여러 이점이 있습니다.

- 불변성: 이미지가 빌드되고 다이제스트가 생성되면 해당 다이제스트에 연결된
    내용은 변경할 수 없습니다. 즉, 다이제스트를 사용하여 이미지를 풀하면
    처음에 빌드된 것과 정확히 같은 이미지를 가져온다고 확신할 수
    있습니다.

- 보안: 다이제스트는 이미지 내용이 변조되지 않았음을 보장하여 공급망 공격을
    방지하는 데 도움이 됩니다. 이미지 내용이 조금만 바뀌어도 완전히 다른
    다이제스트가 생성됩니다.

- 일관성: 다이제스트를 사용하면 서로 다른 환경에서 같은 이미지가 사용되도록
    보장하여, 개발, 스테이징, 프로덕션 환경 간에 차이가 생길 위험을
    줄입니다.

## Docker Hardened Image 다이제스트

이미지 다이제스트로 DHI를 참조하면 애플리케이션이 항상 정확히 같은 안전한 이미지 버전을 사용하도록 보장하여 보안과 규정 준수를 강화할 수 있습니다.

## 이미지 다이제스트 보기

### Docker CLI 사용하기

Docker 이미지의 이미지 다이제스트를 보려면 다음 명령을 사용합니다. `<image-name>:<tag>`를 이미지 이름과 태그로 바꾸세요.

```console
$ docker buildx imagetools inspect <image-name>:<tag>
```

### Docker Hub UI 사용하기

1. [Docker Hub](https://hub.docker.com/)로 이동하여 로그인합니다.
2. 조직의 네임스페이스로 이동하여 미러링된 DHI 저장소를 엽니다.
3. **Tags** 탭을 선택하여 이미지 변형을 확인합니다.
4. 목록의 각 태그에는 이미지의 SHA-256 값을 보여주는 **Digest** 필드가 있습니다.

## 다이제스트로 이미지 풀하기

다이제스트로 이미지를 풀하면 지정한 다이제스트로 식별되는 정확한 이미지 버전을 풀하도록 보장됩니다.

다이제스트를 사용하여 Docker 이미지를 풀하려면 다음 명령을 사용합니다. `<image-name>`을 이미지 이름으로, `<digest>`를 이미지 다이제스트로 바꾸세요.

```console
$ docker pull <image-name>@sha256:<digest>
```

예를 들어 다이제스트가 `94a00394bc5a8ef503fb59db0a7d0ae9e1110866e8aee8ba40cd864cea69ea1a`인 `docs/dhi-python:3.13` 이미지를 다이제스트로 풀하려면 다음을 실행합니다.

```console
$ docker pull docs/dhi-python@sha256:94a00394bc5a8ef503fb59db0a7d0ae9e1110866e8aee8ba40cd864cea69ea1a
```

## 멀티 플랫폼 이미지와 매니페스트

Docker Hardened Images는 멀티 플랫폼 이미지로 게시됩니다. 즉, 하나의 이미지 태그(예: `docs/dhi-python:3.13`)가 `linux/amd64`, `linux/arm64` 등 여러 운영 체제와 CPU 아키텍처를 지원할 수 있습니다.

멀티 플랫폼 태그는 단일 이미지를 가리키는 대신 매니페스트 목록(인덱스라고도 함)을 가리킵니다. 매니페스트 목록은 지원되는 플랫폼마다 하나씩, 여러 이미지 다이제스트를 참조하는 상위 수준의 객체입니다.

`docker buildx imagetools inspect`를 사용하여 멀티 플랫폼 이미지를 검사하면 다음과 비슷한 내용이 표시됩니다.

```text
Name:      docs/dhi-python:3.13
MediaType: application/vnd.docker.distribution.manifest.list.v2+json
Digest:    sha256:6e05...d231

Manifests:
  Name:        docs/dhi-python:3.13@sha256:94a0...ea1a
  Platform:    linux/amd64
  ...

  Name:        docs/dhi-python:3.13@sha256:7f1d...bc43
  Platform:    linux/arm64
  ...
```

- 매니페스트 목록 다이제스트(`sha256:6e05...d231`)는 멀티 플랫폼 이미지 전체를
    식별합니다.
- 플랫폼별 이미지마다 자체 다이제스트가 있습니다(예: `linux/amd64`의
    `sha256:94a0...ea1a`).

### 이것이 중요한 이유

- 재현성: 서로 다른 아키텍처에서 컨테이너를 빌드하거나 실행하는 경우, 태그만
    사용하면 플랫폼에 맞는 이미지 다이제스트로
    확인(resolve)됩니다.
- 검증: 플랫폼에 맞는 특정 이미지 다이제스트를 풀하고 검증하여, 매니페스트
    목록만이 아니라 정확한 이미지 버전을 사용하고 있는지 확인할 수
    있습니다.
- 정책 적용: Docker Scout로 다이제스트 기반 정책을 적용할 때, 각 플랫폼 변형은
    해당 다이제스트를 사용하여 개별적으로 평가됩니다.
