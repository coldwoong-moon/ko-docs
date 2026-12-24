<!-- 원문: https://www.postgresql.org/docs/19/uuid-ossp.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# F.51. uuid-ossp: UUID 생성기 {#UUID-OSSP}

`uuid-ossp` 모듈은 여러 표준 알고리즘 가운데 하나를 사용하여 범용 고유 식별자(UUID)를 생성하는 함수를 제공합니다. 특정한 특수 UUID 상수를 생성하는 함수도 있습니다. 이 모듈은 코어 PostgreSQL에서 사용할 수 있는 것을 넘어서는 특별한 요구 사항이 있을 때만 필요합니다. UUID를 생성하는 내장 방법은 [9.15절](functions-uuid.md)을 참고하세요.

이 모듈은 "신뢰할 수 있는" 것으로 간주됩니다. 즉 현재 데이터베이스에 대한 `CREATE` 권한이 있는 슈퍼유저가 아닌 사용자도 설치할 수 있습니다.

## F.51.1. `uuid-ossp` 함수 {#UUID-OSSP-FUNCTIONS-SECT}

[표 F.36](#UUID-OSSP-FUNCTIONS)에는 UUID를 생성하는 데 사용할 수 있는 함수가 나와 있습니다. 관련 표준인 ITU-T Rec. X.667, ISO/IEC 9834-8:2005, [RFC 4122](https://datatracker.ietf.org/doc/html/rfc4122)는 버전 번호 1, 3, 4, 5로 식별되는, UUID를 생성하는 네 가지 알고리즘을 규정합니다. (버전 2 알고리즘은 없습니다.) 이 알고리즘은 각각 서로 다른 종류의 애플리케이션에 적합할 수 있습니다.

<a id="UUID-OSSP-FUNCTIONS"></a>**표 F.36. UUID 생성 함수**

| 함수<br>설명 |
| --- |
| `uuid_generate_v1 ()` → `uuid`<br>버전 1 UUID를 생성합니다. 여기에는 컴퓨터의 MAC 주소와 타임스탬프가 포함됩니다. 이 종류의 UUID는 식별자를 만든 컴퓨터의 신원과 만든 시각을 드러내므로, 보안에 민감한 특정 애플리케이션에는 적합하지 않을 수 있다는 점에 유의하세요. |
| `uuid_generate_v1mc ()` → `uuid`<br>버전 1 UUID를 생성하지만, 컴퓨터의 실제 MAC 주소 대신 임의의 멀티캐스트 MAC 주소를 사용합니다. |
| `uuid_generate_v3 ( namespace uuid, name text )` → `uuid`<br>지정한 입력 이름을 사용하여 지정한 네임스페이스에서 버전 3 UUID를 생성합니다. 네임스페이스는 [표 F.37](#UUID-OSSP-CONSTANTS)에 나와 있는 `uuid_ns_*()` 함수가 생성하는 특수 상수 가운데 하나여야 합니다. (이론적으로는 어떤 UUID든 될 수 있습니다.) 이름은 선택한 네임스페이스 안의 식별자입니다.<br>예를 들면 다음과 같습니다.<br>`SELECT uuid_generate_v3(uuid_ns_url(), 'http://www.postgresql.org');`<br>이름 매개변수는 MD5로 해시되므로 생성된 UUID에서 평문을 도출할 수 없습니다. 이 방법으로 UUID를 생성하는 데는 임의의 요소나 환경에 의존하는 요소가 없으므로 재현할 수 있습니다. |
| `uuid_generate_v4 ()` → `uuid`<br>전적으로 난수에서 파생되는 버전 4 UUID를 생성합니다. |
| `uuid_generate_v5 ( namespace uuid, name text )` → `uuid`<br>버전 5 UUID를 생성합니다. 해싱 방법으로 SHA-1을 사용한다는 점을 제외하면 버전 3 UUID와 같이 동작합니다. SHA-1이 MD5보다 더 안전하다고 여겨지므로 버전 3보다 버전 5를 선호해야 합니다. |

<a id="UUID-OSSP-CONSTANTS"></a>**표 F.37. UUID 상수를 반환하는 함수**

| 함수<br>설명 |
| --- |
| `uuid_nil ()` → `uuid`<br>실제 UUID로는 나타나지 않는 "nil" UUID 상수를 반환합니다. |
| `uuid_ns_dns ()` → `uuid`<br>UUID의 DNS 네임스페이스를 지정하는 상수를 반환합니다. |
| `uuid_ns_url ()` → `uuid`<br>UUID의 URL 네임스페이스를 지정하는 상수를 반환합니다. |
| `uuid_ns_oid ()` → `uuid`<br>UUID의 ISO 객체 식별자(OID) 네임스페이스를 지정하는 상수를 반환합니다. (이는 ASN.1 OID에 관한 것이며 PostgreSQL에서 사용하는 OID와는 관련이 없습니다.) |
| `uuid_ns_x500 ()` → `uuid`<br>UUID의 X.500 고유 이름(DN) 네임스페이스를 지정하는 상수를 반환합니다. |

## F.51.2. `uuid-ossp` 빌드하기 {#UUID-OSSP-BUILDING}

역사적으로 이 모듈은 OSSP UUID 라이브러리에 의존했으며, 모듈의 이름은 여기에서 비롯되었습니다. OSSP UUID 라이브러리는 여전히 [http://www.ossp.org/pkg/lib/uuid/](http://www.ossp.org/pkg/lib/uuid/)에서 찾을 수 있지만, 잘 유지 관리되지 않고 있으며 새로운 플랫폼으로 이식하기가 점점 더 어려워지고 있습니다. 이제 일부 플랫폼에서는 OSSP 라이브러리 없이 `uuid-ossp`를 빌드할 수 있습니다. FreeBSD와 다른 일부 BSD 파생 플랫폼에서는 적합한 UUID 생성 함수가 코어 `libc` 라이브러리에 포함되어 있습니다. Linux, macOS, 다른 일부 플랫폼에서는 적합한 함수가 `libuuid` 라이브러리에서 제공되며, 이 라이브러리는 원래 `e2fsprogs` 프로젝트에서 나왔습니다(현대 Linux에서는 `util-linux-ng`의 일부로 간주됩니다). `configure`를 호출할 때 BSD 함수를 사용하려면 `--with-uuid=bsd`를, `e2fsprogs`의 `libuuid`를 사용하려면 `--with-uuid=e2fs`를, OSSP UUID 라이브러리를 사용하려면 `--with-uuid=ossp`를 지정하세요. 특정 머신에서 이 라이브러리 가운데 둘 이상을 사용할 수 있으므로 `configure`는 자동으로 하나를 선택하지 않습니다.

## F.51.3. 저자 {#UUID-OSSP-AUTHOR}

Peter Eisentraut [peter_e@gmx.net](mailto:peter_e@gmx.net)
