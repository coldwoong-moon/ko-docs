<!-- 원문: https://docs.docker.com/build/bake/stdlib/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Bake 표준 라이브러리 함수

| 이름                                                 | 설명                                                                                                                                                                                                                                           |
|:----------------------------------------------------|:-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| [`absolute`](#absolute)                             | 주어진 숫자가 음수이면 그에 해당하는 양수를 반환하고, 그렇지 않으면 주어진 숫자를 그대로 반환합니다.                                                                                                                               |
| [`add`](#add)                                       | 주어진 두 숫자의 합을 반환합니다.                                                                                                                                                                                                            |
| [`and`](#and)                                       | 주어진 부울 값에 논리 AND 연산을 적용합니다.                                                                                                                                                                                       |
| [`base64decode`](#base64decode)                     | base64 시퀀스가 들어 있는 문자열을 디코딩합니다.                                                                                                                                                                                                       |
| [`base64encode`](#base64encode)                     | 문자열을 base64 시퀀스로 인코딩합니다.                                                                                                                                                                                                               |
| [`basename`](#basename)                             | 경로의 마지막 요소를 반환합니다.                                                                                                                                                                                                                  |
| [`bcrypt`](#bcrypt)                                 | Blowfish 암호를 사용해 주어진 문자열의 해시를 계산합니다.                                                                                                                                                                                       |
| [`byteslen`](#byteslen)                             | 주어진 버퍼의 전체 바이트 수를 반환합니다.                                                                                                                                                                                               |
| [`bytesslice`](#bytesslice)                         | 주어진 버퍼에서 하위 슬라이스를 추출합니다.                                                                                                                                                                                                           |
| [`can`](#can)                                       | 첫 번째 인수로 주어진 표현식의 평가를 시도합니다.                                                                                                                                                                                        |
| [`ceil`](#ceil)                                     | 주어진 값보다 크거나 같은 가장 작은 정수를 반환합니다.                                                                                                                                                                  |
| [`chomp`](#chomp)                                   | 주어진 문자열의 끝에서 하나 이상의 줄 바꿈 문자를 제거합니다.                                                                                                                                                                             |
| [`chunklist`](#chunklist)                           | 하나의 목록을 각각 최대 주어진 개수만큼의 요소를 갖는 여러 목록으로 나눕니다.                                                                                                                                                        |
| [`cidrhost`](#cidrhost)                             | 주어진 IP 네트워크 주소 접두사 안에서 전체 호스트 IP 주소를 계산합니다.                                                                                                                                                                          |
| [`cidrnetmask`](#cidrnetmask)                       | CIDR 표기법으로 주어진 IPv4 주소 접두사를 서브넷 마스크 주소로 변환합니다.                                                                                                                                                                   |
| [`cidrsubnet`](#cidrsubnet)                         | 주어진 IP 네트워크 주소 접두사 안에서 서브넷 주소를 계산합니다.                                                                                                                                                                                |
| [`cidrsubnets`](#cidrsubnets)                       | 단일 서브넷 확장만이 아니라 연속된 여러 서브넷 주소를 한 번에 계산합니다.                                                                                                                                                    |
| [`coalesce`](#coalesce)                             | 주어진 인수 중 null이 아닌 첫 번째 인수를 반환하고, null이 아닌 인수가 없으면 오류를 발생시킵니다.                                                                                                                                     |
| [`coalescelist`](#coalescelist)                     | 주어진 시퀀스 중 길이가 0보다 큰 첫 번째 시퀀스를 반환합니다.                                                                                                                                                                        |
| [`compact`](#compact)                               | 주어진 문자열 목록에서 빈 문자열 요소를 모두 제거합니다.                                                                                                                                                                                    |
| [`concat`](#concat)                                 | 주어진 모든 목록이나 튜플을 입력 순서를 유지하면서 하나의 시퀀스로 연결합니다.                                                                                                                                           |
| [`contains`](#contains)                             | 주어진 값이 주어진 목록, 튜플 또는 집합에 있는 값이면 true를, 그렇지 않으면 false를 반환합니다.                                                                                                                                                     |
| [`convert`](#convert)                               | 타입 표현식 지원을 위한 HCL의 customdecode 확장을 사용해 값을 지정된 타입 제약으로 변환합니다.                                                                                                                                     |
| [`csvdecode`](#csvdecode)                           | 주어진 문자열을 (RFC 4180에 정의된) 쉼표로 구분된 값으로 구문 분석하고, 첫 번째 행을 객체 속성을 정의하는 헤더 행으로 사용해 데이터 테이블을 나타내는 객체 맵을 반환합니다.                                         |
| [`dirname`](#dirname)                               | 경로의 디렉터리를 반환합니다.                                                                                                                                                                                                                     |
| [`distinct`](#distinct)                             | 남은 요소의 순서를 유지하면서 주어진 목록에서 중복된 값을 제거합니다.                                                                                                                                                        |
| [`divide`](#divide)                                 | 주어진 첫 번째 숫자를 두 번째 숫자로 나눕니다.                                                                                                                                                                                                        |
| [`element`](#element)                               | 주어진 목록이나 튜플에서 주어진 인덱스의 요소를 반환하며, 주어진 인덱스가 요소 개수보다 크면 나머지 연산을 적용합니다.                                                                                 |
| [`equal`](#equal)                                   | 주어진 두 값이 같으면 true를, 그렇지 않으면 false를 반환합니다.                                                                                                                                                                                  |
| [`flatten`](#flatten)                               | 주어진 요소 중 그 자체가 시퀀스인 요소를 모든 중첩 요소를 연결해 평탄화한 튜플로 대체해, 목록, 집합 또는 튜플 값을 튜플로 변환합니다.                                                        |
| [`floor`](#floor)                                   | 주어진 값보다 작거나 같은 가장 큰 정수를 반환합니다.                                                                                                                                                                     |
| [`format`](#format)                                 | C 함수 \"printf\"와 비슷한 구문을 사용해 일련의 인수에 서식 동사를 적용하여 문자열을 구성합니다.                                                                                                                      |
| [`formatdate`](#formatdate)                         | 사용 중단됨: 대신 formattimestamp를 사용하세요. RFC 3339 구문으로 주어진 타임스탬프를 형식 문자열에 설명된 대로 다른 기계 지향 시간 구문의 타임스탬프로 형식화합니다.                                                          |
| [`formatlist`](#formatlist)                         | C 함수 \"printf\"와 비슷한 구문을 사용해 일련의 인수에 서식 동사를 적용하여 문자열 목록을 구성합니다.                                                                                                             |
| [`formattimestamp`](#formattimestamp)               | RFC 3339 구문의 타임스탬프 문자열이나 유닉스 타임스탬프 정수를 형식 문자열에 설명된 대로 다른 기계 지향 시간 구문의 타임스탬프로 형식화합니다. 특수 형식 문자열 "X"는 초 단위의 유닉스 타임스탬프를 반환합니다. |
| [`greaterthan`](#greaterthan)                       | 두 번째 숫자가 첫 번째 숫자보다 큰 경우에만 true를 반환합니다.                                                                                                                                                                             |
| [`greaterthanorequalto`](#greaterthanorequalto)     | 두 번째 숫자가 첫 번째 숫자보다 크거나 같은 경우에만 true를 반환합니다.                                                                                                                                                                 |
| [`hasindex`](#hasindex)                             | 주어진 컬렉션을 주어진 키로 오류 없이 인덱싱할 수 있으면 true를, 그렇지 않으면 false를 반환합니다.                                                                                                                            |
| [`homedir`](#homedir)                               | 현재 사용자의 홈 디렉터리를 반환합니다.                                                                                                                                                                                                           |
| [`indent`](#indent)                                 | 주어진 문자열의 각 줄 바꿈 문자 뒤에 주어진 개수만큼 공백을 추가합니다.                                                                                                                                                                      |
| [`index`](#index)                                   | 주어진 컬렉션에서 주어진 키의 요소를 반환하고, 해당 요소가 없으면 오류를 발생시킵니다.                                                                                                                                    |
| [`indexof`](#indexof)                               | 목록에서 주어진 값의 요소 인덱스를 찾습니다.                                                                                                                                                                                                 |
| [`int`](#int)                                       | 주어진 숫자의 소수 부분을 버립니다.                                                                                                                                                                                                 |
| [`join`](#join)                                     | 주어진 모든 목록의 요소를 구분자로 연결해 하나의 문자열을 만듭니다.                                                                                                                                                   |
| [`jsondecode`](#jsondecode)                         | 주어진 문자열을 JSON으로 구문 분석하고 JSON 문서가 설명하는 내용에 해당하는 값을 반환합니다.                                                                                                                                               |
| [`jsonencode`](#jsonencode)                         | 주어진 값의 JSON 표현이 들어 있는 문자열을 반환합니다.                                                                                                                                                                                |
| [`keys`](#keys)                                     | 주어진 맵의 키 목록을 사전순으로 반환합니다.                                                                                                                                                                                |
| [`length`](#length)                                 | 주어진 컬렉션의 요소 개수를 반환합니다.                                                                                                                                                                                              |
| [`lessthan`](#lessthan)                             | 두 번째 숫자가 첫 번째 숫자보다 작은 경우에만 true를 반환합니다.                                                                                                                                                                                |
| [`lessthanorequalto`](#lessthanorequalto)           | 두 번째 숫자가 첫 번째 숫자보다 작거나 같은 경우에만 true를 반환합니다.                                                                                                                                                                    |
| [`log`](#log)                                       | 주어진 밑에 대한 주어진 숫자의 로그를 반환합니다.                                                                                                                                                                                         |
| [`lookup`](#lookup)                                 | 주어진 맵에서 주어진 키의 요소 값을 반환하고, 해당 요소가 없으면 기본값을 반환합니다.                                                                                                                    |
| [`lower`](#lower)                                   | 모든 유니코드 문자를 해당하는 소문자로 변환한 문자열을 반환합니다.                                                                                                                                                         |
| [`max`](#max)                                       | 주어진 모든 숫자 중 가장 큰 숫자를 반환합니다.                                                                                                                                                                                        |
| [`md5`](#md5)                                       | 주어진 문자열의 MD5 해시를 계산하고 16진수로 인코딩합니다.                                                                                                                                                                      |
| [`merge`](#merge)                                   | 주어진 맵의 모든 요소를 하나의 맵으로 병합하거나, 주어진 객체의 속성을 하나의 객체로 병합합니다.                                                                                                                         |
| [`min`](#min)                                       | 주어진 모든 숫자 중 가장 작은 숫자를 반환합니다.                                                                                                                                                                                        |
| [`modulo`](#modulo)                                 | 주어진 첫 번째 숫자를 두 번째 숫자로 나눈 다음 나머지를 반환합니다.                                                                                                                                                                         |
| [`multiply`](#multiply)                             | 주어진 두 숫자의 곱을 반환합니다.                                                                                                                                                                                                        |
| [`negate`](#negate)                                 | 주어진 숫자에 -1을 곱합니다.                                                                                                                                                                                                                   |
| [`not`](#not)                                       | 주어진 부울 값에 논리 NOT 연산을 적용합니다.                                                                                                                                                                                        |
| [`notequal`](#notequal)                             | 주어진 두 값이 같으면 false를, 그렇지 않으면 true를 반환합니다.                                                                                                                                                                                  |
| [`or`](#or)                                         | 주어진 부울 값에 논리 OR 연산을 적용합니다.                                                                                                                                                                                        |
| [`parseint`](#parseint)                             | 주어진 문자열을 주어진 진법의 숫자로 구문 분석하고, 문자열에 유효하지 않은 문자가 있으면 오류를 발생시킵니다.                                                                                                                                 |
| [`pow`](#pow)                                       | 주어진 숫자를 주어진 지수만큼 거듭제곱한 값을 반환합니다.                                                                                                                                                                                 |
| [`range`](#range)                                   | 특정 범위에 고르게 분포된 숫자 목록을 반환합니다.                                                                                                                                                                                     |
| [`regex`](#regex)                                   | 주어진 정규 표현식 패턴을 주어진 문자열에 적용해 일치 항목 하나에 대한 정보를 반환하고, 일치 항목이 없으면 오류를 발생시킵니다.                                                                                              |
| [`regex_replace`](#regex_replace)                   | 주어진 정규 표현식 패턴을 주어진 문자열에 적용해 모든 일치 항목을 주어진 대체 문자열로 바꿉니다.                                                                                                                         |
| [`regexall`](#regexall)                             | 주어진 정규 표현식 패턴을 주어진 문자열에 적용해 겹치지 않는 모든 일치 항목에 대한 정보 목록을 반환하고, 일치 항목이 없으면 빈 목록을 반환합니다.                                                                      |
| [`replace`](#replace)                               | 주어진 문자열에서 주어진 부분 문자열을 모두 주어진 대체 문자열로 바꿉니다.                                                                                                                                                 |
| [`reverse`](#reverse)                               | 주어진 문자열의 모든 유니코드 문자를 역순으로 뒤집어 반환합니다.                                                                                                                                                                        |
| [`reverselist`](#reverselist)                       | 주어진 목록의 요소를 역순으로 뒤집어 반환합니다.                                                                                                                                                                                           |
| [`rsadecrypt`](#rsadecrypt)                         | RSA로 암호화된 암호문을 복호화합니다.                                                                                                                                                                                                                |
| [`sanitize`](#sanitize)                             | 영숫자가 아닌 모든 문자를 밑줄로 바꿔 Bake 대상 이름에 유효한 문자만 남깁니다.                                                                                                                           |
| [`semvercmp`](#semvercmp)                           | 버전이 제약을 만족하면 true를 반환합니다.                                                                                                                                                                                                      |
| [`sethaselement`](#sethaselement)                   | 주어진 집합에 주어진 요소가 있으면 true를, 그렇지 않으면 false를 반환합니다.                                                                                                                                                                        |
| [`setintersection`](#setintersection)               | 주어진 모든 집합의 교집합을 반환합니다.                                                                                                                                                                                                          |
| [`setproduct`](#setproduct)                         | 둘 이상의 집합의 데카르트 곱을 계산합니다.                                                                                                                                                                                                |
| [`setsubtract`](#setsubtract)                       | 주어진 두 집합의 차집합을 반환합니다.                                                                                                                                                                                               |
| [`setsymmetricdifference`](#setsymmetricdifference) | 주어진 두 집합의 대칭 차집합을 반환합니다.                                                                                                                                                                                              |
| [`setunion`](#setunion)                             | 주어진 모든 집합의 합집합을 반환합니다.                                                                                                                                                                                                                 |
| [`sha1`](#sha1)                                     | 주어진 문자열의 SHA1 해시를 계산하고 16진수로 인코딩합니다.                                                                                                                                                                     |
| [`sha256`](#sha256)                                 | 주어진 문자열의 SHA256 해시를 계산하고 16진수로 인코딩합니다.                                                                                                                                                                   |
| [`sha512`](#sha512)                                 | 주어진 문자열의 SHA512 해시를 계산하고 16진수로 인코딩합니다.                                                                                                                                                                   |
| [`signum`](#signum)                                 | 주어진 숫자가 0이면 0을, 양수이면 1을, 음수이면 -1을 반환합니다.                                                                                                                                     |
| [`slice`](#slice)                                   | 주어진 목록이나 튜플 값의 하위 슬라이스를 추출합니다.                                                                                                                                                                                                |
| [`sort`](#sort)                                     | 주어진 목록의 요소에 사전순 정렬을 적용합니다.                                                                                                                                                                                      |
| [`split`](#split)                                   | 주어진 문자열을 주어진 구분자 부분 문자열이 나타나는 모든 위치에서 나눠 하나 이상의 문자열 목록을 만듭니다.                                                                                                                                |
| [`strlen`](#strlen)                                 | 주어진 문자열의 유니코드 문자(엄밀히는 자소 클러스터) 수를 반환합니다.                                                                                                                                                       |
| [`substr`](#substr)                                 | 주어진 문자열에서 부분 문자열을 추출합니다.                                                                                                                                                                                                          |
| [`subtract`](#subtract)                             | 주어진 두 숫자의 차를 반환합니다.                                                                                                                                                                                                |
| [`timeadd`](#timeadd)                               | 주어진 기간 문자열이 나타내는 기간을 주어진 RFC 3339 타임스탬프 문자열에 더해 다른 RFC 3339 타임스탬프를 반환합니다.                                                                                                             |
| [`timestamp`](#timestamp)                           | 현재 날짜와 시간의 문자열 표현을 반환합니다.                                                                                                                                                                                        |
| [`title`](#title)                                   | 문자도 숫자도 아닌 각 문자 뒤의 글자 하나를 해당하는 대문자로 바꿉니다.                                                                                                                                                     |
| [`trim`](#trim)                                     | 주어진 문자열의 시작과 끝에서 "cutset"에 있는 문자의 연속된 시퀀스를 제거합니다.                                                                                                                                                  |
| [`trimprefix`](#trimprefix)                         | 주어진 접두사가 있으면 주어진 문자열의 시작 부분에서 제거합니다.                                                                                                                                                                             |
| [`trimspace`](#trimspace)                           | 주어진 문자열의 시작과 끝에서 연속된 (유니코드에 정의된) 공백 문자를 제거합니다.                                                                                                                                         |
| [`trimsuffix`](#trimsuffix)                         | 주어진 접미사가 있으면 주어진 문자열의 시작 부분에서 제거합니다.                                                                                                                                                                             |
| [`try`](#try)                                       | 하나가 성공할 때까지 모든 인수를 차례로 평가하려고 시도하는 가변 인자 함수로, 성공하면 그 결과를 반환하고 모두 실패하면 오류를 반환합니다.                                                                      |
| [`unixtimestampparse`](#unixtimestampparse)         | 유닉스 타임스탬프 정수가 주어지면 구문 분석해 해당 날짜와 시간의 객체 표현을 반환합니다. 유닉스 타임스탬프는 1970년 1월 1일 UTC 이후 경과한 초 수입니다.                                                                   |
| [`upper`](#upper)                                   | 모든 유니코드 문자를 해당하는 대문자로 변환한 문자열을 반환합니다.                                                                                                                                                         |
| [`urlencode`](#urlencode)                           | 주어진 문자열에 URL 인코딩을 적용합니다.                                                                                                                                                                                                              |
| [`uuidv4`](#uuidv4)                                 | 표준 16진수 문자열 형식의 Type-4 UUID를 생성해 반환합니다.                                                                                                                                                                       |
| [`uuidv5`](#uuidv5)                                 | 표준 16진수 문자열 형식의 Type-5 UUID를 생성해 반환합니다.                                                                                                                                                                       |
| [`values`](#values)                                 | 주어진 맵의 요소 값이나 주어진 객체의 속성 값을 키 또는 속성 이름의 사전순으로 반환합니다.                                                                                                       |
| [`zipmap`](#zipmap)                                 | 키 목록과 그에 대응하는 값 목록으로 맵을 구성하며, 두 목록의 길이는 같아야 합니다.                                                                                                                                      |

## `absolute`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    val = "${absolute(-42)}" # => 42
  }
}
```

## `add`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    result = "${add(123, 1)}" # => 124
  }
}
```

## `and`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    result = "${and(true, false)}" # => false
  }
}
```

## `base64decode`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    decoded = "${base64decode("SGVsbG8=")}" # => "Hello"
  }
}
```

## `base64encode`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    encoded = "${base64encode("Hello")}" # => "SGVsbG8="
  }
}
```

## `basename`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    file = "${basename("/usr/local/bin/docker")}" # => "docker"
  }
}
```

## `bcrypt`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    hash = "${bcrypt("mypassword")}" # => "$2a$10$..."
  }
}
```

## `byteslen`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    length = "${byteslen("Docker")}" # => 6
  }
}
```

## `bytesslice`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    part = "${bytesslice("Docker", 0, 3)}" # => "Doc"
  }
}
```

## `can`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    safe = "${can(parseint("123", 10))}" # => true
  }
}
```

## `ceil`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    rounded = "${ceil(3.14)}" # => 4"
  }
}
```

## `chomp`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    result = "${chomp("Hello\n\n")}" # => "Hello"
  }
}
```

## `chunklist`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    result = "${chunklist([1,2,3,4,5], 2)}"     # => [[1,2],[3,4],[5]]
  }
}
```

## `cidrhost`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    result = "${cidrhost("10.0.0.0/16", 5)}"   # => "10.0.0.5"
  }
}
```

## `cidrnetmask`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    mask = "${cidrnetmask("10.0.0.0/16")}"     # => "255.255.0.0"
  }
}
```

## `cidrsubnet`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    subnet = "${cidrsubnet("10.0.0.0/16", 4, 2)}" # => "10.0.32.0/20"
  }
}
```

## `cidrsubnets`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    subs = "${cidrsubnets("10.0.0.0/16", 4, 4)}" # => ["10.0.0.0/20","10.0.16.0/20",...]
  }
}
```

## `coalesce`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    first = "${coalesce(null, "", "docker")}"  # => "docker"
  }
}
```

## `coalescelist`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    first = "${coalescelist([], [1,2], [3])}" # => [1,2]
  }
}
```

## `compact`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    list = "${compact(["a", "", "b", ""])}" # => ["a","b"]
  }
}
```

## `concat`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    list = "${concat([1,2],[3,4])}" # => [1,2,3,4]
  }
}
```

## `contains`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    check = "${contains([1,2,3], 2)}" # => true
  }
}
```

## `convert`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    result = "${convert("42", number)}" # => 42
  }
}
```

## `csvdecode`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    data = "${csvdecode("name,age\nAlice,30\nBob,40")}" # => [{"name":"Alice","age":"30"},{"name":"Bob","age":"40"}]
  }
}
```

## `dirname`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    dir = "${dirname("/usr/local/bin/docker")}" # => "/usr/local/bin"
  }
}
```

## `distinct`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    result = "${distinct([1,2,2,3,3,3])}" # => [1,2,3]
  }
}
```

## `divide`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    result = "${divide(10, 2)}" # => 5
  }
}
```

## `element`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    val = "${element(["a","b","c"], 1)}" # => "b"
  }
}
```

## `equal`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    check = "${equal(2, 2)}" # => true
  }
}
```

## `flatten`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    flat = "${flatten([[1,2],[3,4],[5]])}" # => [1,2,3,4,5]
  }
}
```

## `floor`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    result = "${floor(3.99)}" # => 3
  }
}
```

## `format`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    result = "${format("Hello, %s!", "World")}" # => "Hello, World!"
  }
}
```

## `formatdate`

!!! warning "Warning"

    사용 중단됨: 대신 `formattimestamp`를 사용하세요. `formatdate`는 RFC3339 타임스탬프 문자열만 받습니다.

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    date = "${formatdate("YYYY-MM-DD", "2025-09-16T12:00:00Z")}" # => "2025-09-16"
  }
}
```

## `formattimestamp`

RFC3339 타임스탬프 문자열이나 유닉스 타임스탬프 정수를 형식화합니다. 특수 형식 `X`는 초 단위의 유닉스 타임스탬프를 반환합니다.

```hcl
# docker-bake.hcl
variable "SOURCE_DATE_EPOCH" {
  type    = number
  default = formattimestamp("X", "2015-10-21T00:00:00Z") # => 1445385600
}

target "default" {
  dockerfile = "Dockerfile"
  labels = {
    "org.opencontainers.image.created" = formattimestamp("YYYY-MM-DD'T'hh:mm:ssZ", SOURCE_DATE_EPOCH) # => "2015-10-21T00:00:00Z"
  }
  args = {
    build_date = formattimestamp("YYYY-MM-DD", "2025-09-16T12:00:00Z") # => "2025-09-16"
  }
}
```

## `formatlist`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    list = "${formatlist("Hi %s", ["Alice", "Bob"])}" # => ["Hi Alice","Hi Bob"]
  }
}
```

## `greaterthan`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    result = "${greaterthan(2, 5)}" # => true
  }
}
```

## `greaterthanorequalto`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    result = "${greaterthanorequalto(5, 5)}" # => true
  }
}
```

## `hasindex`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    exists = "${hasindex([10, 20, 30], 1)}"  # => true
    missing = "${hasindex([10, 20, 30], 5)}" # => false
  }
}
```

## `homedir`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    home = "${homedir()}" # => e.g., "/home/user"
  }
}
```

## `indent`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    text = "${indent(4, "Hello\nWorld")}" 
    # => "    Hello\n    World"
  }
}
```

## `index`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    val = "${index({foo = "bar", baz = "qux"}, "baz")}" # => "qux"
  }
}
```

## `indexof`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    pos = "${indexof(["a","b","c"], "b")}" # => 1
  }
}
```

## `int`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    number = "${int(3.75)}" # => 3
  }
}
```

## `join`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    csv = "${join(",", ["a","b","c"])}" # => "a,b,c"
  }
}
```

## `jsondecode`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    obj = "${jsondecode("{\"name\":\"Docker\",\"stars\":5}")}" # => {"name":"Docker","stars":5}
  }
}
```

## `jsonencode`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    str = "${jsonencode({name="Docker", stars=5})}" # => "{\"name\":\"Docker\",\"stars\":5}"
  }
}
```

## `keys`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    list = "${keys({foo = 1, bar = 2, baz = 3})}" 
    # => ["bar","baz","foo"] (sorted order)
  }
}
```

## `length`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    size = "${length([1,2,3,4])}" # => 4
  }
}
```

## `lessthan`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    result = "${lessthan(10, 3)}" # => false
  }
}
```

## `lessthanorequalto`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    result = "${lessthanorequalto(5, 7)}" # => true
  }
}
```

## `log`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    val = "${log(100, 10)}" # => 2
  }
}
```

## `lookup`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    found    = "${lookup({a="apple", b="banana"}, "a", "none")}" # => "apple"
    fallback = "${lookup({a="apple", b="banana"}, "c", "none")}" # => "none"
  }
}
```

## `lower`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    val = "${lower("HELLO")}" # => "hello"
  }
}
```

## `max`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    result = "${max(3, 9, 7)}" # => 9
  }
}
```

## `md5`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    hash = "${md5("docker")}" # => "597dd5f6a..." (hex string)
  }
}
```

## `merge`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    combined = "${merge({a=1, b=2}, {b=3, c=4})}" # => {a=1, b=3, c=4}
  }
}
```

## `min`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    result = "${min(3, 9, 7)}" # => 3
  }
}
```

## `modulo`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    result = "${modulo(10, 3)}" # => 1
  }
}
```

## `multiply`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    result = "${multiply(6, 7)}" # => 42
  }
}
```

## `negate`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    result = "${negate(7)}" # => -7
  }
}
```

## `not`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    result = "${not(true)}" # => false
  }
}
```

## `notequal`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    result = "${notequal(4, 5)}" # => true
  }
}
```

## `or`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    result = "${or(true, false)}" # => true
  }
}
```

## `parseint`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    result = "${parseint("ff", 16)}" # => 255
  }
}
```

## `pow`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    result = "${pow(3, 2)}" # => 9
  }
}
```

## `range`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    result = "${range(0, 5)}" # => [0,1,2,3,4]
  }
}
```

## `regex`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    result = "${regex("h.llo", "hello")}" # => "hello"
  }
}
```

## `regex_replace`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    result = "${regex_replace("[0-9]+", "abc123xyz", "NUM")}" # => "abcNUMxyz"
  }
}
```

## `regexall`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    result = matches = "${regexall("[a-z]+", "abc123xyz")}" # => ["abc","xyz"]
  }
}
```

## `replace`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    result = "${replace("banana", "na", "--")}" # => "ba-- --"
  }
}
```

## `reverse`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    result = "${reverse("stressed")}" # => "desserts"
  }
}
```

## `reverselist`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    result = "${reverselist([1,2,3])}" # => [3,2,1]
  }
}
```

## `rsadecrypt`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    result = "${rsadecrypt("eczGaDhXDbOFRZ...", "MIIEowIBAAKCAQEAgUElV5...")}"
  }
}
```

## `sanitize`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    result = "${sanitize("My App! v1.0")}" # => "My_App__v1_0"
  }
}
```

## `semvercmp`

이 함수는 시맨틱 버전이 제약 집합에 맞는지 확인합니다. 자세한 내용은 [버전 제약 확인하기](https://github.com/Masterminds/semver?tab=readme-ov-file#checking-version-constraints)를 참고하세요.

```hcl
# docker-bake.hcl
variable "ALPINE_VERSION" {
  default = "3.23"
}

target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  platforms = semvercmp(ALPINE_VERSION, ">= 3.20") ? [
    "linux/amd64",
    "linux/arm64",
    "linux/riscv64"
  ] : [
    "linux/amd64",
    "linux/arm64"
  ]
}
```

## `sethaselement`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    result = "${sethaselement([1,2,3], 2)}"  # => true
  }
}
```

## `setintersection`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    result = "${setintersection(["a","b","c"], ["b","c","d"])}" # => ["b","c"]
  }
}
```

## `setproduct`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    result = "${setproduct(["x","y"], [1,2])}" # => [["x",1],["x",2],["y",1],["y",2]]
  }
}
```

## `setsubtract`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    result = "${setsubtract([1,2,3], [2])}" # => [1,3]
  }
}
```

## `setsymmetricdifference`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    result = "${setsymmetricdifference([1,2,3], [3,4])}" # => [1,2,4]
  }
}
```

## `setunion`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    result = "${setunion(["a","b"], ["b","c"])}" # => ["a","b","c"]
  }
}
```

## `sha1`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    result = "${sha1("hello")}" # => "aaf4c61d..." (hex)
  }
}
```

## `sha256`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    result = "${sha256("hello")}" # => "2cf24dba..." (hex)
  }
}
```

## `sha512`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    result = "${sha512("hello")}" # => "9b71d224..." (hex)
  }
}
```

## `signum`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    zero = "${signum(0)}"    # => 0
    pos  = "${signum(12)}"   # => 1
    neg  = "${signum(-12)}"  # => -1
  }
}
```

## `slice`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    result = "${slice(["a","b","c","d"], 1, 3)}" # => ["b","c"]
  }
}
```

## `sort`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    result = "${sort(["b","c","a"])}" # => ["a","b","c"]
  }
}
```

## `split`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    result = "${split(",", "a,b,c")}" # => ["a","b","c"]
  }
}
```

## `strlen`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    result = "${strlen("Docker")}" # => 6
  }
}
```

## `substr`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    result = "${substr("abcdef", 2, 3)}" # => "cde"
  }
}
```

## `subtract`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    result = "${subtract(10, 3)}" # => 7
  }
}
```

## `timeadd`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    result = "${timeadd("2025-09-24T12:00:00Z", "1h30m")}" # => "2025-09-24T13:30:00Z"
  }
}
```

## `timestamp`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    result = "${timestamp()}" # => current RFC3339 time at evaluation
  }
}
```

## `title`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    result = "${title("hello world-from_docker")}" # => "Hello World-From_Docker"
  }
}
```

## `trim`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    result = "${trim("--hello--", "-")}" # => "hello"
  }
}
```

## `trimprefix`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    result = "${trimprefix("docker-build", "docker-")}" # => "build"
  }
}
```

## `trimspace`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    result = "${trimspace("   hello   ")}" # => "hello"
  }
}
```

## `trimsuffix`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    result = "${trimsuffix("filename.txt", ".txt")}" # => "filename"
  }
}
```

## `try`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    # First expr errors (invalid hex), second succeeds → returns 255
    val1 = "${try(parseint("zz", 16), parseint("ff", 16))}" # => 255

    # First expr errors (missing key), fallback string is used
    val2 = "${try(index({a="apple"}, "b"), "fallback")}"    # => "fallback"
  }
}
```

## `unixtimestampparse`

반환되는 객체에는 다음과 같은 속성이 있습니다.

* `year` (Number) 유닉스 타임스탬프의 연도입니다.
* `year_day` (Number) 유닉스 타임스탬프의 연중 일자입니다. 범위는 윤년이 아닌 해에는 1-365, 윤년에는 1-366입니다.
* `day` (Number) 유닉스 타임스탬프의 월중 일자입니다.
* `month` (Number) 유닉스 타임스탬프의 연중 월입니다.
* `month_name` (String) 유닉스 타임스탬프의 월 이름입니다(예: "January").
* `weekday` (Number) 유닉스 타임스탬프의 요일입니다.
* `weekday_name` (String) 유닉스 타임스탬프의 요일 이름입니다(예: "Sunday").
* `hour` (Number) 유닉스 타임스탬프의 하루 중 시간입니다. 범위는 0-23입니다.
* `minute` (Number) 유닉스 타임스탬프의 시간 내 분 오프셋입니다. 범위는 0-59입니다.
* `second` (Number) 유닉스 타임스탬프의 분 내 초 오프셋입니다. 범위는 0-59입니다.
* `rfc3339` (String) RFC3339 형식 문자열입니다.
* `iso_year` (Number) ISO 8601 연도 번호입니다.
* `iso_week` (Number) ISO 8601 주 번호입니다.

```hcl
# docker-bake.hcl
variable "SOURCE_DATE_EPOCH" {
  type    = number
  default = 1690328596
}

target "default" {
  args = {
    SOURCE_DATE_EPOCH = SOURCE_DATE_EPOCH
  }
  labels = {
    "org.opencontainers.image.created" = unixtimestampparse(SOURCE_DATE_EPOCH).rfc3339
  }
}
```

## `upper`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    result = "${upper("hello")}" # => "HELLO"
  }
}
```

## `urlencode`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    url = "${urlencode("a b=c&d")}" # => "a+b%3Dc%26d"
  }
}
```

## `uuidv4`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    id = "${uuidv4()}" # => random v4 UUID each evaluation
  }
}
```

## `uuidv5`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    # Uses the DNS namespace UUID per RFC 4122
    # "6ba7b810-9dad-11d1-80b4-00c04fd430c8"
    id = "${uuidv5("6ba7b810-9dad-11d1-80b4-00c04fd430c8", "example.com")}"
    # => always "9073926b-929f-31c2-abc9-fad77ae3e8eb" for "example.com"
  }
}
```

## `values`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    vals = "${values({a=1, c=3, b=2})}" # => [1,2,3] (ordered by key: a,b,c)
  }
}
```

## `zipmap`

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    obj = "${zipmap(["name","stars"], ["Docker", 5])}" # => {name="Docker", stars=5}
  }
}
```
