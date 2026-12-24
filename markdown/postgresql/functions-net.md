<!-- 원문: https://www.postgresql.org/docs/19/functions-net.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 9.12. 네트워크 주소 함수와 연산자 {#FUNCTIONS-NET}

IP 네트워크 주소 타입인 `cidr`과 `inet`은 [표 9.1](functions-comparison.md#FUNCTIONS-COMPARISON-OP-TABLE)에 나온 일반적인 비교 연산자와, [표 9.39](#CIDR-INET-OPERATORS-TABLE)과 [표 9.40](#CIDR-INET-FUNCTIONS-TABLE)에 나온 특수한 연산자와 함수를 지원합니다.

모든 `cidr` 값은 암시적으로 `inet`으로 캐스트할 수 있으므로, 아래에 `inet`에 작용하는 것으로 나온 연산자와 함수는 `cidr` 값에도 작동합니다. (`inet`과 `cidr`에 대한 별도의 함수가 있는 경우는 두 경우의 동작이 달라야 하기 때문입니다.) 또한 `inet` 값을 `cidr`로 캐스트하는 것도 허용됩니다. 이렇게 하면 유효한 `cidr` 값을 만들기 위해 넷마스크 오른쪽의 모든 비트가 조용히 0이 됩니다.

<a id="CIDR-INET-OPERATORS-TABLE"></a>**표 9.39. IP 주소 연산자**

| 연산자<br>설명<br>예 |
| --- |
| `inet << inet` → `boolean`<br>서브넷이 서브넷에 엄격히 포함되는가? 이 연산자와 다음 네 연산자는 서브넷 포함 여부를 검사합니다. 두 주소의 네트워크 부분만 고려하고(넷마스크 오른쪽의 비트는 무시) 한 네트워크가 다른 네트워크와 동일하거나 그 서브넷인지 판단합니다.<br>`inet '192.168.1.5' << inet '192.168.1/24'` → `t`<br>`inet '192.168.0.5' << inet '192.168.1/24'` → `f`<br>`inet '192.168.1/24' << inet '192.168.1/24'` → `f` |
| `inet <<= inet` → `boolean`<br>서브넷이 서브넷에 포함되거나 같은가?<br>`inet '192.168.1/24' <<= inet '192.168.1/24'` → `t` |
| `inet >> inet` → `boolean`<br>서브넷이 서브넷을 엄격히 포함하는가?<br>`inet '192.168.1/24' >> inet '192.168.1.5'` → `t` |
| `inet >>= inet` → `boolean`<br>서브넷이 서브넷을 포함하거나 같은가?<br>`inet '192.168.1/24' >>= inet '192.168.1/24'` → `t` |
| `inet && inet` → `boolean`<br>어느 한 서브넷이 다른 서브넷을 포함하거나 같은가?<br>`inet '192.168.1/24' && inet '192.168.1.80/28'` → `t`<br>`inet '192.168.1/24' && inet '192.168.2.0/28'` → `f` |
| `~ inet` → `inet`<br>비트 NOT을 계산합니다.<br>`~ inet '192.168.1.6'` → `63.87.254.249` |
| `inet & inet` → `inet`<br>비트 AND를 계산합니다.<br>`inet '192.168.1.6' & inet '0.0.0.255'` → `0.0.0.6` |
| `inet | inet` → `inet`<br>비트 OR을 계산합니다.<br>`inet '192.168.1.6' | inet '0.0.0.255'` → `192.168.1.255` |
| `inet + bigint` → `inet`<br>주소에 오프셋을 더합니다.<br>`inet '192.168.1.6' + 25` → `192.168.1.31` |
| `bigint + inet` → `inet`<br>주소에 오프셋을 더합니다.<br>`200 + inet '::ffff:fff0:1'` → `::ffff:255.240.0.201` |
| `inet - bigint` → `inet`<br>주소에서 오프셋을 뺍니다.<br>`inet '192.168.1.43' - 36` → `192.168.1.7` |
| `inet - inet` → `bigint`<br>두 주소의 차이를 계산합니다.<br>`inet '192.168.1.43' - inet '192.168.1.19'` → `24`<br>`inet '::1' - inet '::ffff:1'` → `-4294901760` |

<a id="CIDR-INET-FUNCTIONS-TABLE"></a>**표 9.40. IP 주소 함수**

| 함수<br>설명<br>예 |
| --- |
| `abbrev ( inet )` → `text`<br>축약된 표시 형식을 텍스트로 만듭니다. (결과는 `inet` 출력 함수가 생성하는 것과 같습니다. 역사적인 이유로 넷마스크 부분을 절대 생략하지 않는, `text`로의 명시적 캐스트 결과와 비교할 때만 "축약된" 것입니다.)<br>`abbrev(inet '10.1.0.0/32')` → `10.1.0.0` |
| `abbrev ( cidr )` → `text`<br>축약된 표시 형식을 텍스트로 만듭니다. (축약은 넷마스크 오른쪽에 있는 모두 0인 옥텟을 버리는 것입니다. [표 8.22](datatype-net-types.md#DATATYPE-NET-CIDR-TABLE)에 더 많은 예가 있습니다.)<br>`abbrev(cidr '10.1.0.0/16')` → `10.1/16` |
| `broadcast ( inet )` → `inet`<br>주소가 속한 네트워크의 브로드캐스트 주소를 계산합니다.<br>`broadcast(inet '192.168.1.5/24')` → `192.168.1.255/24` |
| `family ( inet )` → `integer`<br>주소의 패밀리를 반환합니다. IPv4는 `4`, IPv6는 `6`입니다.<br>`family(inet '::1')` → `6` |
| `host ( inet )` → `text`<br>넷마스크를 무시하고 IP 주소를 텍스트로 반환합니다.<br>`host(inet '192.168.1.0/24')` → `192.168.1.0` |
| `hostmask ( inet )` → `inet`<br>주소가 속한 네트워크의 호스트 마스크를 계산합니다.<br>`hostmask(inet '192.168.23.20/30')` → `0.0.0.3` |
| `inet_merge ( inet, inet )` → `cidr`<br>주어진 두 네트워크를 모두 포함하는 가장 작은 네트워크를 계산합니다.<br>`inet_merge(inet '192.168.1.5/24', inet '192.168.2.5/24')` → `192.168.0.0/22` |
| `inet_same_family ( inet, inet )` → `boolean`<br>주소들이 같은 IP 패밀리에 속하는지 검사합니다.<br>`inet_same_family(inet '192.168.1.5/24', inet '::1')` → `f` |
| `masklen ( inet )` → `integer`<br>넷마스크 길이를 비트 단위로 반환합니다.<br>`masklen(inet '192.168.1.5/24')` → `24` |
| `netmask ( inet )` → `inet`<br>주소가 속한 네트워크의 네트워크 마스크를 계산합니다.<br>`netmask(inet '192.168.1.5/24')` → `255.255.255.0` |
| `network ( inet )` → `cidr`<br>주소의 네트워크 부분을 반환하며 넷마스크 오른쪽에 있는 것은 모두 0으로 만듭니다. (값을 `cidr`로 캐스트하는 것과 동등합니다.)<br>`network(inet '192.168.1.5/24')` → `192.168.1.0/24` |
| `set_masklen ( inet, integer )` → `inet`<br>`inet` 값의 넷마스크 길이를 설정합니다. 주소 부분은 바뀌지 않습니다.<br>`set_masklen(inet '192.168.1.5/24', 16)` → `192.168.1.5/16` |
| `set_masklen ( cidr, integer )` → `cidr`<br>`cidr` 값의 넷마스크 길이를 설정합니다. 새 넷마스크 오른쪽의 주소 비트는 0으로 설정됩니다.<br>`set_masklen(cidr '192.168.1.0/24', 16)` → `192.168.0.0/16` |
| `text ( inet )` → `text`<br>축약되지 않은 IP 주소와 넷마스크 길이를 텍스트로 반환합니다. (`text`로 명시적으로 캐스트한 것과 결과가 같습니다.)<br>`text(inet '192.168.1.5')` → `192.168.1.5/32` |

!!! tip "Tip"

    `abbrev`, `host`, `text` 함수는 주로 IP 주소의 대체 표시 형식을 제공하기 위한 것입니다.

MAC 주소 타입인 `macaddr`과 `macaddr8`은 [표 9.1](functions-comparison.md#FUNCTIONS-COMPARISON-OP-TABLE)에 나온 일반적인 비교 연산자와 [표 9.41](#MACADDR-FUNCTIONS-TABLE)에 나온 특수한 함수를 지원합니다. 또한 위에서 IP 주소에 대해 나온 것과 똑같이 비트 논리 연산자 `~`, `&`, `|`(NOT, AND, OR)도 지원합니다.

<a id="MACADDR-FUNCTIONS-TABLE"></a>**표 9.41. MAC 주소 함수**

| 함수<br>설명<br>예 |
| --- |
| `trunc ( macaddr )` → `macaddr`<br>주소의 마지막 3바이트를 0으로 설정합니다. 남은 접두사는 (PostgreSQL에 포함되지 않은 데이터를 사용하여) 특정 제조업체와 연결할 수 있습니다.<br>`trunc(macaddr '12:34:56:78:90:ab')` → `12:34:56:00:00:00` |
| `trunc ( macaddr8 )` → `macaddr8`<br>주소의 마지막 5바이트를 0으로 설정합니다. 남은 접두사는 (PostgreSQL에 포함되지 않은 데이터를 사용하여) 특정 제조업체와 연결할 수 있습니다.<br>`trunc(macaddr8 '12:34:56:78:90:ab:cd:ef')` → `12:34:56:00:00:00:00:00` |
| `macaddr8_set7bit ( macaddr8 )` → `macaddr8`<br>주소의 7번째 비트를 1로 설정하여, IPv6 주소에 포함하기 위한 수정된 EUI-64라는 것을 만듭니다.<br>`macaddr8_set7bit(macaddr8 '00:34:56:ab:cd:ef')` → `02:34:56:ff:fe:ab:cd:ef` |
