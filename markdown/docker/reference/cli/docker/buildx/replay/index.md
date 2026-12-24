<!-- 원문: https://docs.docker.com/reference/cli/docker/buildx/replay/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker buildx replay

| 설명 | 출처에서 빌드 재현 |
| - | - |
| **사용법** | `docker buildx replay` |

**실험적**

**이 명령은 실험적입니다.**

실험적 기능은 테스트와 피드백을 위한 것으로, 기능이나 설계가 릴리스 간에 예고 없이 변경되거나 향후 릴리스에서 완전히 제거될 수 있습니다.

## 설명

`buildx replay`는 기존 빌드의 SLSA 출처 증명을 읽고, 기록된 프런트엔드, 옵션, 소스 다이제스트를 사용하여 빌드를 재현합니다. 재현은 선택한 빌더에서 실행되며 BuildKit v0.27 이상이 필요합니다.

대상(subject)은 세 가지 형식으로 받습니다.

- `docker-image://<ref>` 또는 `<ref>`만 단독으로 지정: 레지스트리를 통해 해석합니다.
- `oci-layout://<path>[:<tag>]`: 로컬 OCI 레이아웃에서 읽습니다.
- 로컬 증명 파일: in-toto statement(`.intoto.jsonl`),
    서명되지 않은 DSSE 봉투, Sigstore 번들 또는 SLSA 출처 predicate
    단독 파일입니다.

다음 조건을 만족하면 빌드를 재현할 수 있습니다.

- 출처가 `mode=max`로 기록되었습니다
    (`--provenance=mode=max` 또는 `--attest=type=provenance,mode=max`). `mode=min`
    출처에는 재현에 필요한 빌드 인수, 시크릿, SSH가 빠져 있습니다.
- 빌드 컨텍스트가 Git 저장소 또는 HTTP(S) URL이었습니다. 로컬
    디렉터리, 표준 입력, OCI 레이아웃 또는 다른 Bake 대상을 빌드 컨텍스트로
    사용한 빌드는 재현할 수 없습니다.
- `--network=host`를 사용하지 않았습니다. 단, 재현할 때 다른 `--network`를
    전달하는 경우는 예외입니다.
- 기록된 소스를 여전히 사용할 수 있습니다.

재현은 한 번에 하나의 플랫폼을 재빌드합니다. 다중 플랫폼 이미지의 경우 `--platform`으로 플랫폼을 선택합니다. 기본적으로 이미지의 유일한 플랫폼 또는 빌더의 기본 플랫폼이 사용됩니다.

## 하위 명령

| 명령 | 설명 |
| - | - |
| [`docker buildx replay build`](build.md) | 출처와 고정된 재료에서 이미지 재빌드 |
