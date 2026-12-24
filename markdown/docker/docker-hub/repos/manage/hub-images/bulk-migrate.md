<!-- 원문: https://docs.docker.com/docker-hub/repos/manage/hub-images/bulk-migrate/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 이미지 대량 마이그레이션하기

이 안내에서는 Docker Hub 조직이나 네임스페이스 사이에서 Docker 이미지를 대량으로 마이그레이션하는 방법을 설명합니다. 저장소를 통합하든, 조직 구조를 변경하든, 이미지를 새 계정으로 옮기든, 이 기법을 사용하면 이미지 무결성을 유지하면서 효율적으로 마이그레이션할 수 있습니다.

이 주제는 점차 규모를 키워 가는 순서로 구성되어 있습니다.

1. [단일 이미지 태그 마이그레이션하기](#migrate-a-single-image-tag)
2. [저장소의 모든 태그 마이그레이션하기](#migrate-all-tags-for-a-repository)
3. [여러 저장소 마이그레이션하기](#migrate-multiple-repositories)

이 워크플로에 권장되는 도구는 `crane`입니다. `regctl`을 사용하는 동등한 대안도 함께 보여 줍니다. 두 도구 모두 이미지를 로컬로 풀하지 않고 레지스트리 간 복사를 수행하며 다중 아키텍처 이미지를 유지합니다.

`crane`은 단순하고 이미지 복사에 집중된 워크플로를 제공하므로 권장됩니다. `regctl`도 좋은 선택이며, 특히 이미지 복사 외에 더 광범위한 레지스트리 관리 작업에 이미 사용하고 있다면 적합합니다.

!!! note "Note"

    이 주제의 주요 워크플로는 태그가 지정된 이미지만 다룹니다. 태그가 없는 매니페스트나 더 이상 태그에서 도달할 수 없는 콘텐츠는 마이그레이션되지 않습니다. 실제로 이런 것은 대개 사용하지 않는 아티팩트이지만, 마이그레이션하기 전에 이 제한 사항을 알아 두세요. [다이제스트 참조](#migrate-by-digest)를 사용해 태그가 없는 특정 매니페스트를 마이그레이션할 수는 있지만, 저장소에서 태그가 없는 매니페스트를 열거하는 API는 없습니다.

## 사전 요구 사항

시작하기 전에 다음이 준비되어 있는지 확인하세요.

- 다음 중 하나가 설치되어 있고 `$PATH`에서 사용할 수 있어야 합니다.

    - [`crane`](https://github.com/google/go-containerregistry)
    - [`regctl`](https://regclient.org/usage/regctl/)

- 소스 조직과 대상 조직 모두에 대한 푸시 접근 권한
- 선택한 도구에 대해 구성된 레지스트리 인증

## 레지스트리에 인증하기

두 도구 모두 레지스트리에 직접 인증합니다.

- `crane`은 Docker 자격 증명 도우미와 `~/.docker/config.json`을 사용합니다. [crane 문서](https://github.com/google/go-containerregistry/tree/main/cmd/crane/doc)를 참고하세요.
- `regctl`은 자체 구성 파일을 사용하며 Docker 자격 증명을 가져올 수 있습니다. [regctl 문서](https://github.com/regclient/regclient/tree/main/docs)를 참고하세요.

사용하는 레지스트리와 도구의 인증 안내를 따르세요.

## 단일 이미지 태그 마이그레이션하기

가장 단순하고 일반적인 마이그레이션 시나리오입니다.

다음 예제 스크립트는 레지스트리 사이에서 이미지 매니페스트를 직접 복사하고, 다중 아키텍처 이미지가 있으면 유지합니다. 마이그레이션하려는 태그마다 이 과정을 반복합니다. 환경 변수 값을 소스 및 대상 조직 이름, 저장소 이름, 태그로 바꾸세요.

```bash
#!/usr/bin/env bash
set -euo pipefail

SRC_ORG="oldorg"
DEST_ORG="neworg"
REPO="myapp"
TAG="1.2.3"

SRC_IMAGE="${SRC_ORG}/${REPO}:${TAG}"
DEST_IMAGE="${DEST_ORG}/${REPO}:${TAG}"

# Using crane (recommended)
crane cp "${SRC_IMAGE}" "${DEST_IMAGE}"

# Using regctl (alternative)
# regctl image copy "${SRC_IMAGE}" "${DEST_IMAGE}"
```

### 다이제스트로 마이그레이션하기

태그 대신 다이제스트로 특정 이미지를 마이그레이션하려면 소스 참조에 다이제스트를 사용합니다. 이는 태그가 업데이트되었더라도 정확한 이미지 버전을 마이그레이션해야 할 때 유용합니다. 환경 변수 값을 소스 및 대상 조직 이름, 저장소 이름, 다이제스트, 태그로 바꾸세요. 복사 작업에 `crane`과 `regctl` 중에서 선택할 수 있습니다.

```bash
#!/usr/bin/env bash
set -euo pipefail

SRC_ORG="oldorg"
DEST_ORG="neworg"
REPO="myapp"
DIGEST="sha256:abcd1234..."
TAG="stable"

SRC_IMAGE="${SRC_ORG}/${REPO}@${DIGEST}"
DEST_IMAGE="${DEST_ORG}/${REPO}:${TAG}"

# Using crane
crane cp "${SRC_IMAGE}" "${DEST_IMAGE}"

# Using regctl
# regctl image copy "${SRC_IMAGE}" "${DEST_IMAGE}"
```

## 저장소의 모든 태그 마이그레이션하기

저장소에서 태그가 지정된 모든 이미지를 마이그레이션하려면 Docker Hub API를 사용해 태그를 열거하고 각각을 복사합니다. 다음 예제 스크립트는 주어진 저장소의 모든 태그를 가져와 반복문으로 마이그레이션합니다. 이 방식은 로컬 자원에 과도한 부담을 주지 않으면서 태그가 많은 저장소로 확장됩니다. Docker Hub 요청에는 속도 제한이 있으므로, 큰 저장소의 경우 지연이나 페이지 처리를 추가해야 할 수 있습니다.

환경 변수 값을 소스 및 대상 조직 이름과 저장소 이름으로 바꾸세요. 소스 저장소가 비공개라면 풀 접근 권한이 있는 자격 증명으로 `HUB_USER`와 `HUB_TOKEN`도 설정합니다. 복사 작업에 `crane`과 `regctl` 중에서 선택할 수도 있습니다.

```bash
#!/usr/bin/env bash
set -euo pipefail

# Use environment variables if set, otherwise use defaults
SRC_ORG="${SRC_ORG:-oldorg}"
DEST_ORG="${DEST_ORG:-neworg}"
REPO="${REPO:-myapp}"

# Optional: for private repositories
# HUB_USER="your-username"
# HUB_TOKEN="your-access-token"
# AUTH="-u ${HUB_USER}:${HUB_TOKEN}"
AUTH=""

TOOL="crane"   # or: TOOL="regctl"

TAGS_URL="https://hub.docker.com/v2/repositories/${SRC_ORG}/${REPO}/tags?page_size=100"

while [[ -n "${TAGS_URL}" && "${TAGS_URL}" != "null" ]]; do
  RESP=$(curl -fsSL ${AUTH} "${TAGS_URL}")

  echo "${RESP}" | jq -r '.results[].name' | while read -r TAG; do
    [[ -z "${TAG}" ]] && continue

    SRC_IMAGE="${SRC_ORG}/${REPO}:${TAG}"
    DEST_IMAGE="${DEST_ORG}/${REPO}:${TAG}"

    echo "Migrating ${SRC_IMAGE} → ${DEST_IMAGE}"

    case "${TOOL}" in
      crane)
        crane cp "${SRC_IMAGE}" "${DEST_IMAGE}"
        ;;
      regctl)
        regctl image copy "${SRC_IMAGE}" "${DEST_IMAGE}"
        ;;
    esac
  done

  TAGS_URL=$(echo "${RESP}" | jq -r '.next')
done
```

!!! note "Note"

    계정에 권한이 있으면 Docker Hub는 첫 푸시 때 대상 저장소를 자동으로 만듭니다.

## 여러 저장소 마이그레이션하기

여러 저장소를 마이그레이션하려면 목록을 만들고 각 저장소에 대해 단일 저장소 스크립트를 실행합니다.

예를 들어 저장소 이름이 들어 있는 `repos.txt` 파일을 만듭니다.

```text
api
web
worker
```

이전 절의 스크립트를 `migrate-single-repo.sh`로 저장합니다. 그런 다음 파일의 각 저장소를 처리하는 다음 예제 스크립트를 실행합니다. 환경 변수 값을 소스 및 대상 조직 이름으로 바꾸세요.

```bash
#!/usr/bin/env bash
set -euo pipefail

SRC_ORG="oldorg"
DEST_ORG="neworg"

while read -r REPO; do
  [[ -z "${REPO}" ]] && continue
  echo "==== Migrating repo: ${REPO}"
  SRC_ORG="${SRC_ORG}" DEST_ORG="${DEST_ORG}" REPO="${REPO}" ./migrate-single-repo.sh
done < repos.txt
```

## 마이그레이션 무결성 검증하기

복사한 후 다이제스트를 비교해 소스와 대상이 일치하는지 확인합니다.

### 기본 다이제스트 검증

다음 예제 스크립트는 소스와 대상 모두에서 특정 태그의 이미지 다이제스트를 가져와 비교합니다. 다이제스트가 일치하면 마이그레이션이 성공한 것입니다. 환경 변수 값을 소스 및 대상 조직 이름, 저장소 이름, 태그로 바꾸세요. 다이제스트를 가져오는 데 `crane`과 `regctl` 중에서 선택할 수 있습니다.

```bash
#!/usr/bin/env bash
set -euo pipefail

SRC_ORG="oldorg"
DEST_ORG="neworg"
REPO="myapp"
TAG="1.2.3"

SRC_IMAGE="${SRC_ORG}/${REPO}:${TAG}"
DEST_IMAGE="${DEST_ORG}/${REPO}:${TAG}"

# Using crane
SRC_DIGEST=$(crane digest "${SRC_IMAGE}")
DEST_DIGEST=$(crane digest "${DEST_IMAGE}")

# Using regctl (alternative)
# SRC_DIGEST=$(regctl image digest "${SRC_IMAGE}")
# DEST_DIGEST=$(regctl image digest "${DEST_IMAGE}")

echo "Source:      ${SRC_DIGEST}"
echo "Destination: ${DEST_DIGEST}"

if [[ "${SRC_DIGEST}" == "${DEST_DIGEST}" ]]; then
  echo "✓ Migration verified: digests match"
else
  echo "✗ Migration failed: digests do not match"
  exit 1
fi
```

### 다중 아키텍처 검증

다중 아키텍처 이미지의 경우 모든 플랫폼이 올바르게 복사되었는지 확인하기 위해 매니페스트 목록도 검증합니다. 환경 변수 값을 소스 및 대상 조직 이름, 저장소 이름, 태그로 바꾸세요. 매니페스트를 가져오는 데 `crane`과 `regctl` 중에서 선택할 수 있습니다.

```bash
#!/usr/bin/env bash
set -euo pipefail

SRC_ORG="oldorg"
DEST_ORG="neworg"
REPO="myapp"
TAG="1.2.3"

SRC_IMAGE="${SRC_ORG}/${REPO}:${TAG}"
DEST_IMAGE="${DEST_ORG}/${REPO}:${TAG}"

# Using crane
SRC_MANIFEST=$(crane manifest "${SRC_IMAGE}")
DEST_MANIFEST=$(crane manifest "${DEST_IMAGE}")

# Using regctl (alternative)
# SRC_MANIFEST=$(regctl image manifest --format raw-body "${SRC_IMAGE}")
# DEST_MANIFEST=$(regctl image manifest --format raw-body "${DEST_IMAGE}")

# Check if it's a manifest list (multi-arch)
if echo "${SRC_MANIFEST}" | jq -e '.manifests' > /dev/null 2>&1; then
  echo "Multi-arch image detected"
  
  # Compare platform list
  SRC_PLATFORMS=$(echo "${SRC_MANIFEST}" | jq -r '.manifests[] | "\(.platform.os)/\(.platform.architecture)"' | sort)
  DEST_PLATFORMS=$(echo "${DEST_MANIFEST}" | jq -r '.manifests[] | "\(.platform.os)/\(.platform.architecture)"' | sort)
  
  if [[ "${SRC_PLATFORMS}" == "${DEST_PLATFORMS}" ]]; then
    echo "✓ Platform list matches:"
    echo "${SRC_PLATFORMS}"
  else
    echo "✗ Platform lists do not match"
    echo "Source platforms:"
    echo "${SRC_PLATFORMS}"
    echo "Destination platforms:"
    echo "${DEST_PLATFORMS}"
    exit 1
  fi
else
  echo "Single-arch image"
fi
```

## 마이그레이션 완료하기

이미지를 마이그레이션한 후 다음 추가 단계를 완료합니다.

1. Docker Hub UI에서 또는 API를 통해 저장소 메타데이터를 복사합니다.

    - README 콘텐츠
    - 저장소 설명
    - 주제와 태그

2. 소스와 일치하도록 저장소 설정을 구성합니다.

    - 공개 상태(공개 또는 비공개)
    - 팀 권한과 접근 제어

3. 대상 조직에서 통합을 다시 구성합니다.

    - 웹훅
    - 자동 빌드
    - 보안 스캐너

4. 프로젝트의 이미지 참조를 업데이트합니다.

    - Dockerfile에서 `FROM oldorg/repo:tag`를 `FROM neworg/repo:tag`로 변경합니다.
    - 배포 구성을 업데이트합니다.
    - 문서를 업데이트합니다.

5. 이전 위치를 사용 중단 처리합니다.

    - 새 위치를 가리키도록 소스 저장소 설명을 업데이트합니다.
    - 이전 저장소를 비공개나 읽기 전용으로 만들기 전에 유예 기간을 두는 것을 고려합니다.
