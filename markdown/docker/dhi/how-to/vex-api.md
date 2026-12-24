<!-- 원문: https://docs.docker.com/dhi/how-to/vex-api/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Hardened Image의 VEX 조회하기

[DHI API](../tools/api.md)의 `imagePackagesForImageCoords` 쿼리를 사용해 다이제스트로 Docker Hardened Image(DHI)의 VEX 문과 억제된 CVE를 가져오는 안내 예제입니다. 이 쿼리는 이미지 다이제스트를 받아 모든 패키지, 각 패키지에 보고된 모든 CVE, Docker가 해당 CVE를 억제하는지 여부와 그 이유를 반환합니다.

!!! note "Note"

    일회성 조회나 로컬 스캔 워크플로에는 [`docker scout vex get`](scan.md#export-vex-attestations)이 더 간단할 수 있습니다. 많은 이미지를 프로그래밍 방식으로 조회해야 할 때 여기서 설명하는 API를 사용하세요.

API 엔드포인트와 인증은 [DHI API 사용하기](../tools/api.md)를 참고하세요. 이 페이지에서는 유효한 토큰이 이미 있다고 가정합니다.

## 억제된 CVE 조회하기

다음은 이 예제에서 사용하는 `imagePackagesForImageCoords` 쿼리입니다. 이미지의 모든 패키지, 각 패키지에 보고된 모든 CVE, Docker가 해당 CVE를 억제하는지 여부를 가져옵니다.

```graphql
query BaseVex($ctx: Context!, $q: IpImagePackagesForImageCoordsQuery!) {
  imagePackagesForImageCoords(context: $ctx, query: $q) {
    imagePackages {
      packages {
        package {
          purl
          name
          version
          vulnerabilities {
            sourceId
            isExcepted
            fixedBy
            cvss {
              severity
            }
            vulnerabilityExceptions {
              id
              sourceType
              type
              justification
              additionalDetails
              isDhiStatement
            }
          }
        }
      }
    }
  }
}
```

변수는 다음과 같습니다.

```json
{
  "ctx": { "organization": "your-org" },
  "q": {
    "digest": "sha256:<platform-manifest-digest>",
    "hostName": "hub.docker.com",
    "repoName": "your-org/your-repo",
    "includeExcepted": true,
    "includeNodsa": true
  }
}
```

전체 인수 레퍼런스는 [`imagePackagesForImageCoords`](../tools/api.md#imagepackagesforimagecoords)를 참고하세요.

### 액세스 토큰 받기

[DHI API 사용하기](../tools/api.md#authentication)에 설명된 대로 조직 액세스 토큰(OAT)이나 개인 액세스 토큰(PAT)을 액세스 토큰으로 교환합니다.

```console
$ DHI_API_TOKEN=$(curl -s -X POST https://hub.docker.com/v2/auth/token \
  -H "Content-Type: application/json" \
  -d "{\"identifier\": \"<identifier>\", \"secret\": \"<token>\"}" \
  | jq -r .access_token)
```

`identifier`에는 PAT의 경우 Docker Hub 사용자 이름을, OAT의 경우 조직 이름을 사용합니다.

### 요청 보내기

쿼리와 변수를 [DHI API 사용하기](../tools/api.md#request-format)에 설명된 요청 본문으로 결합합니다. 쿼리가 여러 줄에 걸쳐 있으므로 다음 예제에서는 `jq`를 사용해 본문을 안전하게 구성합니다.

```console
$ QUERY='query BaseVex($ctx: Context!, $q: IpImagePackagesForImageCoordsQuery!) {
  imagePackagesForImageCoords(context: $ctx, query: $q) {
    imagePackages {
      packages {
        package {
          purl
          name
          version
          vulnerabilities {
            sourceId
            isExcepted
            fixedBy
            cvss {
              severity
            }
            vulnerabilityExceptions {
              id
              sourceType
              type
              justification
              additionalDetails
              isDhiStatement
            }
          }
        }
      }
    }
  }
}'

$ curl https://api.dso.docker.com/v1/graphql \
  -H "Authorization: Bearer $DHI_API_TOKEN" \
  -H "Content-Type: application/json" \
  -d "$(jq -n --arg query "$QUERY" '{
    query: $query,
    variables: {
      ctx: { organization: "your-org" },
      q: {
        digest: "sha256:<platform-manifest-digest>",
        hostName: "hub.docker.com",
        repoName: "your-org/your-repo",
        includeExcepted: true,
        includeNodsa: true
      }
    }
  }')"
```

조직, 다이제스트, 호스트, 저장소를 자신의 값으로 바꾸세요.

## 응답 예시

다음 예시는 패키지 하나만 남기고 줄인 것입니다.

```json
{
  "package": {
    "purl": "pkg:deb/debian/tar@1.35%2Bdfsg-3.1%2Bdhi1?os_distro=trixie&os_name=debian&os_version=13",
    "name": "tar",
    "version": "1.35+dfsg-3.1+dhi1",
    "vulnerabilities": [
      {
        "sourceId": "CVE-2025-45582",
        "cvss": { "severity": "MEDIUM" },
        "fixedBy": null,
        "isExcepted": false,
        "vulnerabilityExceptions": []
      },
      {
        "sourceId": "CVE-2026-18477",
        "cvss": { "severity": "MEDIUM" },
        "fixedBy": null,
        "isExcepted": true,
        "vulnerabilityExceptions": [
          {
            "id": "debian-nodsa-CVE-2026-18477",
            "sourceType": "EXTERNAL",
            "type": "FALSE_POSITIVE",
            "justification": null,
            "additionalDetails": "Debian NODSA",
            "isDhiStatement": false
          }
        ]
      }
    ]
  }
}
```

CVE가 억제되었는지는 `isExcepted`로 확인합니다. 전체 응답 필드 레퍼런스와 OpenVEX 매핑은 [`imagePackagesForImageCoords`](../tools/api.md#imagepackagesforimagecoords)를 참고하세요.

## 사용자 지정 이미지 조회하기

DHI VEX 문은 [사용자 지정 기능](customize.md)으로 빌드한 이미지에 직접 적용됩니다. 사용자 지정한 이미지 자체의 다이제스트를 조회하면 패키지, CVE, 억제 정보를 한 번의 호출로 얻을 수 있습니다. 기본 이미지를 따로 조회할 필요는 없습니다.

## 주의 사항

새로운 권고와 평가가 게시되면 특정 다이제스트의 억제 목록이 바뀔 수 있습니다. 응답을 영구적인 것으로 취급하지 말고 다이제스트별로 결과를 짧은 TTL로 캐시하세요.
