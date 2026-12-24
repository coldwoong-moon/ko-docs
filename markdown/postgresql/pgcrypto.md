<!-- 원문: https://www.postgresql.org/docs/19/pgcrypto.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# F.26. pgcrypto: 암호화 함수 {#PGCRYPTO}

`pgcrypto` 모듈은 PostgreSQL용 암호화 함수를 제공합니다.

이 모듈은 "신뢰할 수 있는" 것으로 간주됩니다. 즉 현재 데이터베이스에 대한 `CREATE` 권한이 있는 슈퍼유저가 아닌 사용자도 설치할 수 있습니다.

`pgcrypto`에는 OpenSSL이 필요하며, PostgreSQL을 빌드할 때 OpenSSL 지원을 선택하지 않았으면 설치되지 않습니다.

## F.26.1. 일반 해싱 함수 {#PGCRYPTO-GENERAL-HASHING-FUNCS}

### F.26.1.1. `digest()` {#PGCRYPTO-GENERAL-HASHING-FUNCS-DIGEST}

```text
digest(data text, type text) returns bytea
digest(data bytea, type text) returns bytea
```

지정한 `data`의 바이너리 해시를 계산합니다. `type`은 사용할 알고리즘입니다. 표준 알고리즘은 `md5`, `sha1`, `sha224`, `sha256`, `sha384`, `sha512`입니다. 또한 OpenSSL이 지원하는 모든 다이제스트 알고리즘이 자동으로 인식됩니다.

다이제스트를 16진수 문자열로 얻으려면 결과에 `encode()`를 사용하세요. 예를 들면 다음과 같습니다.

```sql
CREATE OR REPLACE FUNCTION sha1(bytea) RETURNS text AS $$
    SELECT encode(digest($1, 'sha1'), 'hex')
$$ LANGUAGE SQL STRICT IMMUTABLE;
```

### F.26.1.2. `hmac()` {#PGCRYPTO-GENERAL-HASHING-FUNCS-HMAC}

```text
hmac(data text, key text, type text) returns bytea
hmac(data bytea, key bytea, type text) returns bytea
```

키 `key`를 사용하여 `data`의 해시 기반 MAC을 계산합니다. `type`은 `digest()`에서와 같습니다.

이는 `digest()`와 비슷하지만 키를 알아야만 해시를 다시 계산할 수 있습니다. 이렇게 하면 누군가 데이터를 변경하고 그에 맞게 해시도 변경하는 시나리오를 막을 수 있습니다.

키가 해시 블록 크기보다 크면 먼저 키를 해시하고 그 결과를 키로 사용합니다.

## F.26.2. 비밀번호 해싱 함수 {#PGCRYPTO-PASSWORD-HASHING-FUNCS}

`crypt()`와 `gen_salt()` 함수는 비밀번호를 해싱하기 위해 특별히 설계되었습니다. `crypt()`는 해싱을 수행하고 `gen_salt()`는 해싱에 사용할 알고리즘 매개변수를 준비합니다.

`crypt()`의 알고리즘은 다음과 같은 점에서 일반적인 MD5나 SHA-1 해싱 알고리즘과 다릅니다.

1.  느립니다. 데이터의 양이 매우 적으므로 이것이 비밀번호 무차별 대입을 어렵게 만드는 유일한 방법입니다.

2.  *솔트(salt)*라고 하는 임의의 값을 사용하므로, 비밀번호가 같은 사용자라도 암호화된 비밀번호는 서로 다릅니다. 이는 알고리즘을 역으로 풀어내는 것에 대한 추가 방어이기도 합니다.

3.  결과에 알고리즘 유형을 포함하므로 서로 다른 알고리즘으로 해시한 비밀번호가 공존할 수 있습니다.

4.  일부는 적응형입니다. 즉 컴퓨터가 더 빨라지면 기존 비밀번호와의 비호환성을 일으키지 않고 알고리즘이 더 느려지도록 조정할 수 있습니다.

[표 F.19](#PGCRYPTO-CRYPT-ALGORITHMS)에는 `crypt()` 함수가 지원하는 알고리즘이 나와 있습니다.

<a id="PGCRYPTO-CRYPT-ALGORITHMS"></a>**표 F.19. `crypt()`가 지원하는 알고리즘**

| 알고리즘 | 최대 비밀번호 길이 | 적응형 여부 | 솔트 비트 | 출력 길이 | 설명 |
| --- | --- | --- | --- | --- | --- |
| `bf` | 72 | 예 | 128 | 60 | Blowfish 기반, 변형 2a |
| `md5` | 무제한 | 아니요 | 48 | 34 | MD5 기반 crypt |
| `xdes` | 8 | 예 | 24 | 20 | 확장 DES |
| `des` | 8 | 아니요 | 12 | 13 | 원래 유닉스 crypt |
| `sha256crypt` | 무제한 | 예 | 최대 32 | 80 | 공개적으로 사용할 수 있는 참조 구현 [Unix crypt using SHA-256 and SHA-512](https://www.akkadia.org/drepper/SHA-crypt.txt)를 바탕으로 수정함 |
| `sha512crypt` | 무제한 | 예 | 최대 32 | 123 | 공개적으로 사용할 수 있는 참조 구현 [Unix crypt using SHA-256 and SHA-512](https://www.akkadia.org/drepper/SHA-crypt.txt)를 바탕으로 수정함 |

### F.26.2.1. `crypt()` {#PGCRYPTO-PASSWORD-HASHING-FUNCS-CRYPT}

```text
crypt(password text, salt text) returns text
```

`password`의 crypt(3) 스타일 해시를 계산합니다. 새 비밀번호를 저장할 때는 `gen_salt()`를 사용하여 새 `salt` 값을 생성해야 합니다. 비밀번호를 확인하려면 저장된 해시 값을 `salt`로 전달하고 결과가 저장된 값과 일치하는지 테스트하세요.

새 비밀번호를 설정하는 예는 다음과 같습니다.

```sql
UPDATE ... SET pswhash = crypt('new password', gen_salt('md5'));
```

인증의 예는 다음과 같습니다.

```sql
SELECT (pswhash = crypt('entered password', pswhash)) AS pswmatch FROM ... ;
```

입력한 비밀번호가 맞으면 `true`를 반환합니다.

### F.26.2.2. `gen_salt()` {#PGCRYPTO-PASSWORD-HASHING-FUNCS-GEN-SALT}

```text
gen_salt(type text [, iter_count integer ]) returns text
```

`crypt()`에서 사용할 새로운 임의의 솔트 문자열을 생성합니다. 솔트 문자열은 `crypt()`에 어떤 알고리즘을 사용할지도 알려 줍니다.

`type` 매개변수는 해싱 알고리즘을 지정합니다. 허용되는 유형은 `des`, `xdes`, `md5`, `bf`, `sha256crypt`, `sha512crypt`입니다. 마지막 두 개인 `sha256crypt`와 `sha512crypt`는 현대적인 `SHA-2` 기반 비밀번호 해시입니다.

`iter_count` 매개변수를 사용하면 반복 횟수가 있는 알고리즘에 대해 사용자가 반복 횟수를 지정할 수 있습니다. 횟수가 많을수록 비밀번호를 해시하는 데 시간이 더 걸리므로 해독하는 데도 시간이 더 걸립니다. 하지만 횟수가 너무 많으면 해시를 계산하는 데 몇 년이 걸릴 수 있으며, 이는 다소 비현실적입니다. `iter_count` 매개변수를 생략하면 기본 반복 횟수가 사용됩니다. `iter_count`에 허용되는 값은 알고리즘에 따라 다르며 [표 F.20](#PGCRYPTO-ICFC-TABLE)에 나와 있습니다.

<a id="PGCRYPTO-ICFC-TABLE"></a>**표 F.20. `crypt()`의 반복 횟수**

| 알고리즘 | 기본값 | 최소 | 최대 |
| --- | --- | --- | --- |
| `xdes` | 725 | 1 | 16777215 |
| `bf` | 6 | 4 | 31 |
| `sha256crypt, sha512crypt` | 5000 | 1000 | 999999999 |

`xdes`의 경우 반복 횟수가 홀수여야 한다는 추가 제한이 있습니다.

적절한 반복 횟수를 고르려면, 원래 DES crypt가 당시의 하드웨어에서 초당 4개의 해시 속도를 내도록 설계되었다는 점을 고려하세요. 초당 4개의 해시보다 느리면 아마도 사용성이 떨어질 것입니다. 초당 100개의 해시보다 빠르면 아마도 너무 빠를 것입니다.

[표 F.21](#PGCRYPTO-HASH-SPEED-TABLE)은 여러 해싱 알고리즘의 상대적인 느린 정도를 개괄적으로 보여 줍니다. 이 표는 비밀번호에 소문자만 들어 있거나 대소문자와 숫자가 들어 있다고 가정할 때, 8자 비밀번호의 모든 문자 조합을 시도하는 데 시간이 얼마나 걸리는지 보여 줍니다. `crypt-bf` 항목에서 슬래시 뒤의 숫자는 `gen_salt`의 `iter_count` 매개변수입니다.

`sha256crypt`와 `sha512crypt`의 기본 `iter_count`인 `5000`은 현대 하드웨어에서는 너무 낮은 것으로 간주되지만, 더 강력한 비밀번호 해시를 생성하도록 조정할 수 있습니다. 그 밖에는 두 해시 `sha256crypt`와 `sha512crypt` 모두 안전한 것으로 간주됩니다.

<a id="PGCRYPTO-HASH-SPEED-TABLE"></a>**표 F.21. 해시 알고리즘 속도**

| 알고리즘 | 초당 해시 수 | `[a-z]`의 경우 | `[A-Za-z0-9]`의 경우 | `md5 hash` 대비 소요 시간 |
| --- | --- | --- | --- | --- |
| `crypt-bf/8` | 1792 | 4년 | 3927년 | 100k |
| `crypt-bf/7` | 3648 | 2년 | 1929년 | 50k |
| `crypt-bf/6` | 7168 | 1년 | 982년 | 25k |
| `crypt-bf/5` | 13504 | 188일 | 521년 | 12.5k |
| `crypt-md5` | 171584 | 15일 | 41년 | 1k |
| `crypt-des` | 23221568 | 157.5분 | 108일 | 7 |
| `sha1` | 37774272 | 90분 | 68일 | 4 |
| `md5`(해시) | 150085504 | 22.5분 | 17일 | 1 |

참고 사항은 다음과 같습니다.

-   사용한 머신은 Intel Mobile Core i3입니다.

-   `crypt-des`와 `crypt-md5` 알고리즘의 숫자는 John the Ripper v1.6.38의 `-test` 출력에서 가져왔습니다.

-   `md5 hash` 숫자는 mdcrack 1.2에서 가져왔습니다.

-   `sha1` 숫자는 lcrack-20031130-beta에서 가져왔습니다.

-   `crypt-bf` 숫자는 1000개의 8자 비밀번호를 반복 처리하는 간단한 프로그램을 사용하여 얻었습니다. 이렇게 하면 서로 다른 반복 횟수에서의 속도를 보여 줄 수 있습니다. 참고로 `john -test`는 `crypt-bf/5`에 대해 초당 13506회의 루프를 보여 줍니다. (결과의 차이가 매우 작은 것은 `pgcrypto`의 `crypt-bf` 구현이 John the Ripper에서 사용하는 것과 같다는 사실과 일치합니다.)

"모든 조합을 시도하는 것"은 현실적인 작업이 아니라는 점에 유의하세요. 보통 비밀번호 해독은 일반 단어와 그 다양한 변형이 모두 들어 있는 사전의 도움을 받아 이루어집니다. 따라서 어느 정도 단어와 비슷한 비밀번호라도 위의 숫자가 시사하는 것보다 훨씬 빠르게 해독될 수 있는 반면, 단어와 비슷하지 않은 6자 비밀번호는 해독을 피할 수도 있습니다. 또는 그렇지 않을 수도 있습니다.

## F.26.3. PGP 암호화 함수 {#PGCRYPTO-PGP-ENC-FUNCS}

여기 있는 함수는 OpenPGP([RFC 4880](https://datatracker.ietf.org/doc/html/rfc4880)) 표준의 암호화 부분을 구현합니다. 대칭 키 암호화와 공개 키 암호화가 모두 지원됩니다.

암호화된 PGP 메시지는 2개의 부분, 즉 *패킷*으로 구성됩니다.

-   세션 키가 들어 있는 패킷. 대칭 키나 공개 키로 암호화됩니다.

-   세션 키로 암호화된 데이터가 들어 있는 패킷.

대칭 키(즉 비밀번호)로 암호화할 때는 다음과 같습니다.

1.  지정한 비밀번호를 String2Key(S2K) 알고리즘을 사용하여 해시합니다. 이는 의도적으로 느리고 임의의 솔트를 사용한다는 점에서 `crypt()` 알고리즘과 상당히 비슷하지만, 전체 길이의 바이너리 키를 생성합니다.

2.  별도의 세션 키를 요청하면 새로운 임의의 키가 생성됩니다. 그렇지 않으면 S2K 키가 세션 키로 직접 사용됩니다.

3.  S2K 키를 직접 사용하면 S2K 설정만 세션 키 패킷에 들어갑니다. 그렇지 않으면 세션 키가 S2K 키로 암호화되어 세션 키 패킷에 들어갑니다.

공개 키로 암호화할 때는 다음과 같습니다.

1.  새로운 임의의 세션 키가 생성됩니다.

2.  세션 키는 공개 키를 사용하여 암호화되어 세션 키 패킷에 들어갑니다.

어느 경우든 암호화할 데이터는 다음과 같이 처리됩니다.

1.  선택적 데이터 조작: 압축, UTF-8로의 변환, 줄 끝 변환.

2.  데이터 앞에 임의의 바이트 블록이 붙습니다. 이는 임의의 IV를 사용하는 것과 동등합니다.

3.  임의의 접두부와 데이터의 SHA-1 해시가 덧붙습니다.

4.  이 모든 것이 세션 키로 암호화되어 데이터 패킷에 놓입니다.

### F.26.3.1. `pgp_sym_encrypt()` {#PGCRYPTO-PGP-ENC-FUNCS-PGP-SYM-ENCRYPT}

```text
pgp_sym_encrypt(data text, psw text [, options text ]) returns bytea
pgp_sym_encrypt_bytea(data bytea, psw text [, options text ]) returns bytea
```

대칭 PGP 키 `psw`로 `data`를 암호화합니다. `options` 매개변수에는 아래에 설명된 옵션 설정을 넣을 수 있습니다.

### F.26.3.2. `pgp_sym_decrypt()` {#PGCRYPTO-PGP-ENC-FUNCS-PGP-SYM-DECRYPT}

```text
pgp_sym_decrypt(msg bytea, psw text [, options text ]) returns text
pgp_sym_decrypt_bytea(msg bytea, psw text [, options text ]) returns bytea
```

대칭 키로 암호화된 PGP 메시지를 복호화합니다.

`pgp_sym_decrypt`로 `bytea` 데이터를 복호화하는 것은 허용되지 않습니다. 이는 유효하지 않은 문자 데이터를 출력하는 것을 피하기 위한 것입니다. 원래 텍스트인 데이터를 `pgp_sym_decrypt_bytea`로 복호화하는 것은 괜찮습니다.

`options` 매개변수에는 아래에 설명된 옵션 설정을 넣을 수 있습니다.

### F.26.3.3. `pgp_pub_encrypt()` {#PGCRYPTO-PGP-ENC-FUNCS-PGP-PUB-ENCRYPT}

```text
pgp_pub_encrypt(data text, key bytea [, options text ]) returns bytea
pgp_pub_encrypt_bytea(data bytea, key bytea [, options text ]) returns bytea
```

공개 PGP 키 `key`로 `data`를 암호화합니다. 이 함수에 비밀 키를 전달하면 오류가 발생합니다.

`options` 매개변수에는 아래에 설명된 옵션 설정을 넣을 수 있습니다.

### F.26.3.4. `pgp_pub_decrypt()` {#PGCRYPTO-PGP-ENC-FUNCS-PGP-PUB-DECRYPT}

```text
pgp_pub_decrypt(msg bytea, key bytea [, psw text [, options text ]]) returns text
pgp_pub_decrypt_bytea(msg bytea, key bytea [, psw text [, options text ]]) returns bytea
```

공개 키로 암호화된 메시지를 복호화합니다. `key`는 암호화하는 데 사용한 공개 키에 해당하는 비밀 키여야 합니다. 비밀 키가 비밀번호로 보호되어 있으면 `psw`에 비밀번호를 지정해야 합니다. 비밀번호가 없지만 옵션을 지정하려면 빈 비밀번호를 지정해야 합니다.

`pgp_pub_decrypt`로 `bytea` 데이터를 복호화하는 것은 허용되지 않습니다. 이는 유효하지 않은 문자 데이터를 출력하는 것을 피하기 위한 것입니다. 원래 텍스트인 데이터를 `pgp_pub_decrypt_bytea`로 복호화하는 것은 괜찮습니다.

`options` 매개변수에는 아래에 설명된 옵션 설정을 넣을 수 있습니다.

### F.26.3.5. `pgp_key_id()` {#PGCRYPTO-PGP-ENC-FUNCS-PGP-KEY-ID}

```text
pgp_key_id(bytea) returns text
```

`pgp_key_id`는 PGP 공개 키나 비밀 키의 키 ID를 추출합니다. 또는 암호화된 메시지를 전달하면 데이터를 암호화하는 데 사용한 키 ID를 제공합니다.

2개의 특수한 키 ID를 반환할 수 있습니다.

-   `SYMKEY`

    메시지가 대칭 키로 암호화되었습니다.

-   `ANYKEY`

    메시지가 공개 키로 암호화되었지만 키 ID가 제거되었습니다. 즉 어느 키가 메시지를 복호화하는지 알아보려면 모든 비밀 키를 시도해야 합니다. `pgcrypto` 자체는 그러한 메시지를 생성하지 않습니다.

서로 다른 키가 같은 ID를 가질 수 있다는 점에 유의하세요. 이는 드물지만 정상적인 일입니다. 그러면 클라이언트 애플리케이션은 `ANYKEY`를 처리할 때처럼 각 키로 복호화를 시도하여 어느 것이 맞는지 확인해야 합니다.

### F.26.3.6. `armor()`, `dearmor()` {#PGCRYPTO-PGP-ENC-FUNCS-ARMOR}

```text
armor(data bytea [ , keys text[], values text[] ]) returns text
dearmor(data text) returns bytea
```

이 함수들은 바이너리 데이터를 PGP ASCII 아머(armor) 형식으로 감싸거나 풉니다. 이 형식은 기본적으로 CRC와 추가 서식이 있는 Base64입니다.

`keys`와 `values` 배열을 지정하면 각 키/값 쌍마다 *아머 헤더*가 아머 형식에 추가됩니다. 두 배열은 모두 1차원이어야 하며 길이가 같아야 합니다. 키와 값에는 ASCII가 아닌 문자가 들어갈 수 없습니다.

### F.26.3.7. `pgp_armor_headers` {#PGCRYPTO-PGP-ENC-FUNCS-PGP-ARMOR-HEADERS}

```text
pgp_armor_headers(data text, key out text, value out text) returns setof record
```

`pgp_armor_headers()`는 `data`에서 아머 헤더를 추출합니다. 반환값은 키와 값 두 개의 열이 있는 행의 집합입니다. 키나 값에 ASCII가 아닌 문자가 들어 있으면 UTF-8로 취급합니다.

### F.26.3.8. PGP 함수의 옵션 {#PGCRYPTO-PGP-ENC-FUNCS-OPTS}

옵션의 이름은 GnuPG와 비슷하게 지었습니다. 옵션의 값은 등호 뒤에 지정해야 하며, 옵션은 쉼표로 서로 구분하세요. 예를 들면 다음과 같습니다.

```text
pgp_sym_encrypt(data, psw, 'compress-algo=1, cipher-algo=aes256')
```

`convert-crlf`를 제외한 모든 옵션은 암호화 함수에만 적용됩니다. 복호화 함수는 PGP 데이터에서 매개변수를 가져옵니다.

가장 흥미로운 옵션은 아마도 `compress-algo`와 `unicode-mode`일 것입니다. 나머지는 적절한 기본값을 가지고 있을 것입니다.

#### F.26.3.8.1. cipher-algo {#PGCRYPTO-PGP-ENC-FUNCS-OPTS-CIPHER-ALGO}

사용할 암호 알고리즘입니다.

```text
Values: bf, aes128, aes192, aes256, 3des, cast5
Default: aes128
Applies to: pgp_sym_encrypt, pgp_pub_encrypt
```

#### F.26.3.8.2. compress-algo {#PGCRYPTO-PGP-ENC-FUNCS-OPTS-COMPRESS-ALGO}

사용할 압축 알고리즘입니다. PostgreSQL을 zlib와 함께 빌드한 경우에만 사용할 수 있습니다.

```text
Values:
  0 - no compression
  1 - ZIP compression
  2 - ZLIB compression (= ZIP plus meta-data and block CRCs)
Default: 0
Applies to: pgp_sym_encrypt, pgp_pub_encrypt
```

#### F.26.3.8.3. compress-level {#PGCRYPTO-PGP-ENC-FUNCS-OPTS-COMPRESS-LEVEL}

얼마나 압축할지 지정합니다. 수준이 높을수록 더 작게 압축되지만 더 느립니다. 0은 압축을 비활성화합니다.

```text
Values: 0, 1-9
Default: 6
Applies to: pgp_sym_encrypt, pgp_pub_encrypt
```

#### F.26.3.8.4. convert-crlf {#PGCRYPTO-PGP-ENC-FUNCS-OPTS-CONVERT-CRLF}

암호화할 때 `\n`을 `\r\n`으로 변환하고 복호화할 때 `\r\n`을 `\n`으로 변환할지 지정합니다. RFC 4880은 텍스트 데이터를 `\r\n` 줄바꿈을 사용하여 저장해야 한다고 규정합니다. RFC를 완전히 준수하는 동작을 원하면 이 옵션을 사용하세요.

```text
Values: 0, 1
Default: 0
Applies to: pgp_sym_encrypt, pgp_pub_encrypt, pgp_sym_decrypt, pgp_pub_decrypt
```

#### F.26.3.8.5. disable-mdc {#PGCRYPTO-PGP-ENC-FUNCS-OPTS-DISABLE-MDC}

SHA-1로 데이터를 보호하지 않습니다. 이 옵션을 사용할 유일한 타당한 이유는 RFC 4880에 SHA-1로 보호되는 패킷이 추가되기 이전의 아주 오래된 PGP 제품과의 호환성을 확보하는 것입니다. 최근의 gnupg.org와 pgp.com 소프트웨어는 이를 잘 지원합니다.

```text
Values: 0, 1
Default: 0
Applies to: pgp_sym_encrypt, pgp_pub_encrypt
```

#### F.26.3.8.6. sess-key {#PGCRYPTO-PGP-ENC-FUNCS-OPTS-SESS-KEY}

별도의 세션 키를 사용합니다. 공개 키 암호화는 항상 별도의 세션 키를 사용합니다. 이 옵션은 대칭 키 암호화를 위한 것으로, 대칭 키 암호화는 기본적으로 S2K 키를 직접 사용합니다.

```text
Values: 0, 1
Default: 0
Applies to: pgp_sym_encrypt
```

#### F.26.3.8.7. s2k-mode {#PGCRYPTO-PGP-ENC-FUNCS-OPTS-S2K-MODE}

사용할 S2K 알고리즘입니다.

```text
Values:
  0 - Without salt.  Dangerous!
  1 - With salt but with fixed iteration count.
  3 - Variable iteration count.
Default: 3
Applies to: pgp_sym_encrypt
```

#### F.26.3.8.8. s2k-count {#PGCRYPTO-PGP-ENC-FUNCS-OPTS-S2K-COUNT}

사용할 S2K 알고리즘의 반복 횟수입니다. 1024 이상 65011712 이하의 값이어야 합니다.

```text
Default: A random value between 65536 and 253952
Applies to: pgp_sym_encrypt, only with s2k-mode=3
```

#### F.26.3.8.9. s2k-digest-algo {#PGCRYPTO-PGP-ENC-FUNCS-OPTS-S2K-DIGEST-ALGO}

S2K 계산에 사용할 다이제스트 알고리즘입니다.

```text
Values: md5, sha1
Default: sha1
Applies to: pgp_sym_encrypt
```

#### F.26.3.8.10. s2k-cipher-algo {#PGCRYPTO-PGP-ENC-FUNCS-OPTS-S2K-CIPHER-ALGO}

별도의 세션 키를 암호화하는 데 사용할 암호입니다.

```text
Values: bf, aes, aes128, aes192, aes256
Default: use cipher-algo
Applies to: pgp_sym_encrypt
```

#### F.26.3.8.11. unicode-mode {#PGCRYPTO-PGP-ENC-FUNCS-OPTS-UNICODE-MODE}

텍스트 데이터를 데이터베이스 내부 인코딩에서 UTF-8로, 그리고 그 반대로 변환할지 지정합니다. 데이터베이스가 이미 UTF-8이면 변환은 수행되지 않지만 메시지에 UTF-8 태그가 붙습니다. 이 옵션이 없으면 태그가 붙지 않습니다.

```text
Values: 0, 1
Default: 0
Applies to: pgp_sym_encrypt, pgp_pub_encrypt
```

#### F.26.3.8.12. ignore-cipher-failure {#PGCRYPTO-PGP-ENC-FUNCS-OPTS-IGNORE-CIPHER-FAILURE}

위험합니다! 사용 중인 OpenSSL 암호에서 발생하는 실패를 완전히 무시하여, CVE-2026-14663이 수정되기 이전의 과거 동작과 일치하는 잘못된 복호화 알고리즘을 사용하도록 pgcrypto에 지시합니다. 이는 사용 중인 OpenSSL 구성에서 `cipher-algo`를 사용할 수 없을 때 만들어진, 잘못 암호화된 메시지를 복구해야 하는 사용자만을 위한 것입니다. `ignore-cipher-failure`가 활성화되어 있으면 그러한 결함 있는 메시지에는 올바른 복호화 키가 필요하지 않으므로, 복호화된 평문이 실제로 키 보유자에게서 나온 것이라는 보장이 없습니다.

이를 메시지가 올바르게 암호화되었지만 메시지를 생성한 암호를 현재 OpenSSL 구성에서 사용할 수 없는 경우와 대조해 보세요. `pgcrypto`를 통해 그러한 평문을 복구하려면, 예를 들어 적절한 공급자를 활성화하여 OpenSSL에서 실제 암호를 사용할 수 있게 해야 합니다. 그 시나리오에는 `ignore-cipher-failure`가 필요하지도 않고 도움이 되지도 않습니다. 올바르게 암호화된 메시지를 이 옵션으로 "복호화"한 것이 우연히 PGP 무결성 검사를 통과하더라도, 그 결과는 우연일 뿐이며 복구된 평문을 신뢰할 수 있게 만들지 않습니다.

```text
Values: 0, 1
Default: 0
Applies to: pgp_sym_decrypt, pgp_pub_decrypt
```

### F.26.3.9. GnuPG로 PGP 키 생성하기 {#PGCRYPTO-PGP-ENC-FUNCS-GNUPG}

새 키를 생성하려면 다음과 같이 합니다.

```text
gpg --gen-key
```

권장되는 키 유형은 "DSA and Elgamal"입니다.

RSA 암호화의 경우 DSA나 RSA 서명 전용 키를 마스터로 만든 다음 `gpg --edit-key`로 RSA 암호화 하위 키를 추가해야 합니다.

키의 목록을 표시하려면 다음과 같이 합니다.

```text
gpg --list-secret-keys
```

공개 키를 ASCII 아머 형식으로 내보내려면 다음과 같이 합니다.

```text
gpg -a --export KEYID > public.key
```

비밀 키를 ASCII 아머 형식으로 내보내려면 다음과 같이 합니다.

```text
gpg -a --export-secret-keys KEYID > secret.key
```

이 키를 PGP 함수에 전달하기 전에 키에 `dearmor()`를 사용해야 합니다. 또는 바이너리 데이터를 처리할 수 있으면 명령에서 `-a`를 빼도 됩니다.

자세한 내용은 `man gpg`, [The GNU Privacy Handbook](https://www.gnupg.org/gph/en/manual.html), [https://www.gnupg.org/](https://www.gnupg.org/)에 있는 다른 문서를 참고하세요.

### F.26.3.10. PGP 코드의 제한 {#PGCRYPTO-PGP-ENC-FUNCS-LIMITATIONS}

-   서명을 지원하지 않습니다. 이는 암호화 하위 키가 마스터 키에 속하는지 확인하지 않는다는 의미이기도 합니다.

-   암호화 키를 마스터 키로 사용하는 것을 지원하지 않습니다. 그러한 관행은 일반적으로 권장되지 않으므로 문제가 되지 않을 것입니다.

-   여러 하위 키를 지원하지 않습니다. 이는 일반적인 관행이므로 문제처럼 보일 수 있습니다. 하지만 사용 시나리오가 상당히 다르므로 `pgcrypto`에는 평소에 쓰는 GPG/PGP 키를 사용하지 말고 새 키를 만들어야 합니다.

## F.26.4. 원시 암호화 함수 {#PGCRYPTO-RAW-ENC-FUNCS}

이 함수들은 데이터에 암호만 실행하며, PGP 암호화의 고급 기능은 전혀 없습니다. 따라서 다음과 같은 몇 가지 주요 문제가 있습니다.

1.  사용자 키를 암호 키로 직접 사용합니다.

2.  암호화된 데이터가 수정되었는지 확인하는 무결성 검사를 제공하지 않습니다.

3.  사용자가 IV를 포함한 모든 암호화 매개변수를 직접 관리할 것으로 예상합니다.

4.  텍스트를 처리하지 않습니다.

따라서 PGP 암호화가 도입되면서 원시 암호화 함수의 사용은 권장되지 않습니다.

```text
encrypt(data bytea, key bytea, type text) returns bytea
decrypt(data bytea, key bytea, type text) returns bytea

encrypt_iv(data bytea, key bytea, iv bytea, type text) returns bytea
decrypt_iv(data bytea, key bytea, iv bytea, type text) returns bytea
```

`type`으로 지정한 암호 방법을 사용하여 데이터를 암호화/복호화합니다. `type` 문자열의 구문은 다음과 같습니다.

```text
algorithm [ - mode ] [ /pad: padding ]
```

여기서 `algorithm`은 다음 가운데 하나입니다.

-   `bf`: Blowfish

-   `aes`: AES (Rijndael-128, -192 또는 -256)

그리고 `mode`는 다음 가운데 하나입니다.

-   `cbc`: 다음 블록이 이전 블록에 의존함(기본값)

-   `cfb`: 다음 블록이 이전의 암호화된 블록에 의존함

-   `ecb`: 각 블록이 따로 암호화됨(테스트 전용)

그리고 `padding`은 다음 가운데 하나입니다.

-   `pkcs`: 데이터의 길이는 임의일 수 있음(기본값)

-   `none`: 데이터는 암호 블록 크기의 배수여야 함

따라서 예를 들어 다음은 동등합니다.

```text
encrypt(data, 'fooz', 'bf')
encrypt(data, 'fooz', 'bf-cbc/pad:pkcs')
```

`encrypt_iv`와 `decrypt_iv`에서 `iv` 매개변수는 CBC 모드와 CFB 모드의 초깃값이며, ECB에서는 무시됩니다. 정확히 블록 크기가 아니면 잘리거나 0으로 채워집니다. 이 매개변수가 없는 함수에서는 기본값이 모두 0입니다.

## F.26.5. 난수 데이터 함수 {#PGCRYPTO-RANDOM-DATA-FUNCS}

```text
gen_random_bytes(count integer) returns bytea
```

암호학적으로 강력한 임의의 바이트 `count`개를 반환합니다. 한 번에 최대 1024바이트를 추출할 수 있습니다. 이는 난수 생성기 풀이 고갈되는 것을 피하기 위한 것입니다.

```text
gen_random_uuid() returns uuid
```

버전 4(임의) UUID를 반환합니다. (더 이상 쓰이지 않으며, 이 함수는 내부적으로 같은 이름의 [코어 함수](functions-uuid.md)를 호출합니다.)

## F.26.6. OpenSSL 지원 함수 {#PGCRYPTO-OPENSSL-SUPPORT-FUNCS}

```text
fips_mode() returns boolean
```

OpenSSL이 FIPS 모드가 활성화된 상태로 실행 중이면 `true`를, 그렇지 않으면 `false`를 반환합니다.

## F.26.7. 구성 매개변수 {#PGCRYPTO-CONFIGURATION-PARAMETERS}

`pgcrypto`의 동작을 제어하는 구성 매개변수가 하나 있습니다.

<a id="PGCRYPTO-CONFIGURATION-PARAMETERS-BUILTIN_CRYPTO_ENABLED"></a>`pgcrypto.builtin_crypto_enabled` (`enum`)
:   `pgcrypto.builtin_crypto_enabled`는 내장 암호화 함수 `gen_salt()`와 `crypt()`를 사용할 수 있는지 결정합니다. `off`로 설정하면 이 함수들이 비활성화됩니다. `on`(기본값)이면 이 함수들이 정상적으로 동작합니다. `fips`이면 OpenSSL이 FIPS 모드로 작동하는 것이 감지된 경우 이 함수들이 비활성화됩니다.

    `pgp_sym_encrypt()`와 `pgp_pub_encrypt()`는 내장 암호화를 사용하지 않으므로 영향을 받지 않습니다.

일반적인 사용에서 이 매개변수는 `postgresql.conf`에서 설정하지만, 슈퍼유저는 자신의 세션 안에서 즉석에서 변경할 수 있습니다.

## F.26.8. 참고 {#PGCRYPTO-NOTES}

### F.26.8.1. 구성 {#PGCRYPTO-NOTES-CONFIG}

`pgcrypto`는 주 PostgreSQL `configure` 스크립트의 결과에 따라 스스로를 구성합니다. 여기에 영향을 주는 옵션은 `--with-zlib`와 `--with-ssl=openssl`입니다.

zlib와 함께 컴파일하면 PGP 암호화 함수는 암호화하기 전에 데이터를 압축할 수 있습니다.

`pgcrypto`에는 OpenSSL이 필요합니다. 그렇지 않으면 빌드되거나 설치되지 않습니다.

OpenSSL 3.0.0 이상 버전과 함께 컴파일하는 경우, DES나 Blowfish와 같은 오래된 암호를 사용하려면 `openssl.cnf` 구성 파일에서 레거시 공급자를 활성화해야 합니다.

### F.26.8.2. NULL 처리 {#PGCRYPTO-NOTES-NULL-HANDLING}

SQL의 표준대로, 인수 가운데 하나라도 NULL이면 모든 함수가 NULL을 반환합니다. 이는 부주의하게 사용하면 보안 위험을 만들 수 있습니다.

### F.26.8.3. 보안 제한 {#PGCRYPTO-NOTES-SEC-LIMITS}

모든 `pgcrypto` 함수는 데이터베이스 서버 안에서 실행됩니다. 즉 모든 데이터와 비밀번호가 `pgcrypto`와 클라이언트 애플리케이션 사이에서 평문으로 이동합니다. 따라서 다음을 지켜야 합니다.

1.  로컬로 연결하거나 SSL 연결을 사용하세요.

2.  시스템 관리자와 데이터베이스 관리자를 모두 신뢰해야 합니다.

그럴 수 없다면 클라이언트 애플리케이션 안에서 암호화를 수행하는 것이 더 좋습니다.

이 구현은 [부채널 공격](https://en.wikipedia.org/wiki/Side-channel_attack)에 저항하지 못합니다. 예를 들어 `pgcrypto` 복호화 함수가 완료되는 데 필요한 시간은 지정한 크기의 암호문 사이에서도 서로 다릅니다.

## F.26.9. 저자 {#PGCRYPTO-AUTHOR}

Marko Kreen [markokr@gmail.com](mailto:markokr@gmail.com)

`pgcrypto`는 다음 출처의 코드를 사용합니다.

| 알고리즘 | 저자 | 소스 출처 |
| --- | --- | --- |
| DES crypt | David Burren 외 | FreeBSD libcrypt |
| MD5 crypt | Poul-Henning Kamp | FreeBSD libcrypt |
| Blowfish crypt | Solar Designer | www.openwall.com |
