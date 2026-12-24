<!-- 원문: https://docs.docker.com/docker-hub/image-library/security-metadata/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 보안 메타데이터

Docker Hub는 이미지에 서명, 소프트웨어 자재 명세서(SBOM), 출처 증명 같은 보안 메타데이터가 있으면 이를 표시합니다. 이미지를 풀하기 전에 Docker Hub에서 게시자가 이미지에 무엇을 첨부했는지 확인하세요.

## 지원하는 형식

Docker Hub는 게시자가 다음 방법 중 하나로 첨부한 보안 메타데이터를 찾습니다.

- BuildKit이 이미지 인덱스에 포함하는 증명 매니페스트
- Docker Hardened Images가 사용하는 서명된 증명 같은 OCI 리퍼러(referrer)
- `sha256-<digest>.att` 또는 `<tag>-metadata`처럼 이미지 옆에 태그로 푸시된 증명

## 보안 메타데이터 보기

Docker Hub는 다음 위치에 보안 메타데이터를 표시합니다.

- 검색 결과와 저장소 목록: 방패 아이콘이 보안 메타데이터가 첨부된 이미지를 표시합니다.
- 저장소 페이지: 태그 목록에서 녹색 점이 보안 메타데이터가 있는 각 태그를 표시합니다. 보안 요약에는 자체 **Tag** 목록이 있으며, 여기에서 선택한 태그에 첨부된 항목 수를 표시합니다.
- 태그 페이지: **Security metadata** 탭에 태그에 첨부된 각 항목이 나열됩니다.

태그의 보안 메타데이터를 보는 방법은 다음과 같습니다.

1. [Docker Hub](https://hub.docker.com)에서 저장소 페이지로 이동합니다.
1. 보안 요약의 **Tag** 목록에서 태그를 선택합니다.
1. **View security metadata**를 선택합니다.

    **Security metadata** 탭이 열립니다.

1. 보기를 선택합니다.

    - **Table**: 각 항목의 유형, 다이제스트, 크기를 나열합니다. 행을 펼치면 해당 항목의 어노테이션을 볼 수 있습니다.
    - **Raw**: 디스크립터를 JSON으로 표시합니다.

## 보안 메타데이터 검증하기

Docker Hub는 게시자가 첨부한 그대로 보안 메타데이터를 표시합니다. Docker는 서명이 유효한지 검증하거나 누가 서명했는지 확인하지 않습니다.

메타데이터가 진짜인지 확인하려면 [cosign](https://github.com/sigstore/cosign)이나 [ORAS](https://oras.land/) 같은 도구로 직접 검증하세요. Docker Hardened Images의 경우 [Docker Hardened Image 검증하기](https://docs.docker.com/dhi/how-to/verify/)를 참고하세요.

## 이미지에 보안 메타데이터 추가하기

이미지를 게시하는 경우, 푸시할 때 SBOM과 출처 증명을 첨부하려면 [보안 메타데이터 첨부하기](../repos/manage/hub-images/push.md#attach-security-metadata)를 참고하세요.
