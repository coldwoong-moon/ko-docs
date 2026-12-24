<!-- 원문: https://redis.io/docs/latest/develop/data-types/json/performance/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 성능

성능 벤치마크

Redis JSON이 무엇을 할 수 있는지 미리 감을 잡으려면 다른 Redis 명령과 마찬가지로 `redis-benchmark`로 테스트할 수 있습니다. 하지만 테스트를 더 세밀하게 제어하기 위해, 가까운 시일 내에 공개할 예정인 Go로 작성된 *ReJSONBenchmark*라는 도구를 사용하겠습니다.

다음 수치는 Redis 서버와 벤치마킹 도구를 모두 실행한 AWS EC2 c4.8xlarge 인스턴스에서 얻은 것입니다. 서버 연결은 네트워킹 스택을 통해 이루어집니다. 모든 테스트는 파이프라이닝을 사용하지 않습니다.

> 참고: 아래 결과는 아직 최적화가 거의 되지 않은 Redis JSON의 미리 보기 버전을 사용하여 측정한 것입니다.

## Redis JSON 기준선

### 작은 편인 객체

순전히 합성된 값이지만 흥미로운 JSON 값을 테스트합니다. 테스트 대상은 크기가 380바이트이고 중첩되어 있는 [/tests/files/pass-100.json](https://github.com/RedisLabsModules/redisjson/blob/master/tests/files/pass-100.json)입니다. 먼저 SET을 테스트한 다음, 여러 다른 경로를 사용하여 GET을 테스트합니다.

![ReJSONBenchmark pass-100.json](../../../../../../redis/img/develop_data-types_json_performance_images_bench_pass_100.png.webp)

![ReJSONBenchmark pass-100.json 백분위수](../../../../../../redis/img/develop_data-types_json_performance_images_bench_pass_100_p.png.webp)

### 더 큰 배열

더 큰 값으로 넘어가서, [/tests/files/pass-jsonsl-1.json](https://github.com/RedisLabsModules/redisjson/blob/master/tests/files/pass-jsonsl-1.json)에 있는 1.4kB 배열을 사용합니다.

![ReJSONBenchmark pass-jsonsl-1.json](../../../../../../redis/img/develop_data-types_json_performance_images_bench_pass_jsonsl_1.png.webp)

![ReJSONBenchmark pass-jsonsl-1.json 백분위수](../../../../../../redis/img/develop_data-types_json_performance_images_bench_pass_jsonsl_1_p.png.webp)

### 큰 편인 객체

같은 종류의 테스트를 마무리하기 위해, 이제 [/tests/files/pass-json-parser-0000.json](https://github.com/RedisLabsModules/redisjson/blob/master/tests/files/pass-json-parser-0000.json)에 있는 무려 3.5kB나 되는 거대한 객체를 다뤄 보겠습니다.

![ReJSONBenchmark pass-json-parser-0000.json](../../../../../../redis/img/develop_data-types_json_performance_images_bench_pass_json_parser_0000.png.webp)

![ReJSONBenchmark pass-json-parser-0000.json 백분위수](../../../../../../redis/img/develop_data-types_json_performance_images_bench_pass_json_parser_0000_p.png.webp)

### 숫자 연산

마지막으로 덧셈과 곱셈을 해 보겠습니다.

![ReJSONBenchmark 숫자 연산](../../../../../../redis/img/develop_data-types_json_performance_images_bench_numbers.png.webp)

![ReJSONBenchmark 숫자 연산 백분위수](../../../../../../redis/img/develop_data-types_json_performance_images_bench_numbers_p.png.webp)

### 기준선

기준선을 정하기 위해 Redis [`PING`](https://redis.io/docs/latest/commands/ping/) 명령을 사용하겠습니다.
먼저 `redis-benchmark`가 무엇을 보고하는지 살펴보겠습니다.

```
~$ redis/src/redis-benchmark -n 1000000 ping
====== ping ======
  1000000 requests completed in 7.11 seconds
  50 parallel clients
  3 bytes payload
  keep alive: 1

99.99% <= 1 milliseconds
100.00% <= 1 milliseconds
140587.66 requests per second
```

ReJSONBenchmark의 동시성은 구성할 수 있으므로 몇 가지 설정을 테스트하여 적절한 값을 찾아보겠습니다. 다음은 그 결과이며, 16개의 워커가 최고의 처리량을 낸다는 것을 보여 줍니다.

![ReJSONBenchmark PING](../../../../../../redis/img/develop_data-types_json_performance_images_bench_ping.png.webp)

![ReJSONBenchmark PING 백분위수](../../../../../../redis/img/develop_data-types_json_performance_images_bench_ping_p.png.webp)

벤치마킹 도구가 PING에서 약간 더 나쁜 결과를 내는 점에 유의하세요. `redis-cli`의 140K와 비교하여 116K ops만 냅니다.

### 빈 문자열

또 다른 JSON 벤치마크는 길이가 2바이트에 불과한 값인 빈 문자열(즉, `""`)을 설정하고 가져오는 것입니다. 물론 그다지 유용하지는 않지만, 모듈의 기본 성능에 대해 무언가를 알려 줍니다.

![ReJSONBenchmark 빈 문자열](../../../../../../redis/img/develop_data-types_json_performance_images_bench_empty_string.png.webp)

![ReJSONBenchmark 빈 문자열 백분위수](../../../../../../redis/img/develop_data-types_json_performance_images_bench_empty_string_p.png)

## 서버 측 Lua 스크립팅과의 비교

Redis Open Source의 JSON 성능을 Redis에 내장된 Lua 엔진과 비교합니다. 이를 위해 [/benchmarks/lua](https://github.com/RedisLabsModules/redisjson/tree/master/benchmarks/lua)에 있는 Lua 스크립트를 사용합니다.
이 스크립트는 JSON 또는 MessagePack 형식으로 저장된 값에 대해 JSON의 GET 및 SET 기능을 제공합니다. 각 연산(루트 설정, 루트 가져오기, 경로 설정, 경로 가져오기)은 다양한 크기의 객체에 대해 각 "엔진"으로 실행됩니다.

### 루트 설정하고 가져오기

이 테스트에서는 원시 JSON을 저장하는 것이 가장 좋은 성능을 보이지만, 처리되지 않은 문자열을 제공하는 것이 전부이므로 그리 놀라운 일은 아닙니다. 불투명한 데이터를 캐싱하는 데 Redis를 사용할 수 있고 또 사용해야 하며 JSON "블롭"은 그 한 예일 뿐이지만, 이 방식으로는 전체 값을 업데이트하는 것 외에는 어떤 업데이트도 할 수 없습니다.

따라서 더 의미 있는 비교는 JSON과 MessagePack 변형 간의 비교입니다. 둘 다 들어오는 JSON 값을 실제로 저장하기 전에 처리하기 때문입니다. 이 둘의 속도와 지연 시간은 매우 비슷하게 움직이지만, 절대 측정값은 Redis JSON의 성능이 더 개선될 수 있음을 시사합니다.

![Lua와 비교: 루트 설정](../../../../../../redis/img/develop_data-types_json_performance_images_bench_lua_set_root.png.webp)

![Lua와 비교: 루트 설정 지연 시간](../../../../../../redis/img/develop_data-types_json_performance_images_bench_lua_set_root_l.png.webp)

![Lua와 비교: 루트 가져오기](../../../../../../redis/img/develop_data-types_json_performance_images_bench_lua_get_root.png.webp)

![Lua와 비교: 루트 가져오기 지연 시간](../../../../../../redis/img/develop_data-types_json_performance_images_bench_lua_get_root_l.png.webp)

### 객체의 일부 설정하고 가져오기

이 테스트는 Redis JSON이 존재하는 이유를 보여 줍니다. Lua 변형보다 성능이 뛰어날 뿐만 아니라, 객체의 전체 크기와 관계없이 일정한 속도와 지연 시간을 유지합니다. 여기에 마법은 없습니다. JSON은 값을 역직렬화된 상태로 유지하므로 값의 일부에 접근하는 것이 비교적 비용이 적게 드는 연산입니다. 이와 크게 대조적으로 원시 JSON과 MessagePack은 모두 무언가를 하기 전에 전체 객체를 디코딩해야 합니다(객체가 클수록 비용이 더 많이 드는 과정입니다).

![Lua와 비교: 스칼라 경로 설정](../../../../../../redis/img/develop_data-types_json_performance_images_bench_lua_set_path.png.webp)

![Lua와 비교: 스칼라 경로 설정 지연 시간](../../../../../../redis/img/develop_data-types_json_performance_images_bench_lua_set_path_l.png.webp)

![Lua와 비교: 경로에서 스칼라 가져오기](../../../../../../redis/img/develop_data-types_json_performance_images_bench_lua_get_path.png.webp)

![Lua와 비교: 경로에서 스칼라 가져오기 지연 시간](../../../../../../redis/img/develop_data-types_json_performance_images_bench_lua_get_path_l.png.webp)

### 더 많은 차트

이 차트들은 같은 종류이지만 각 파일(값)별로 독립적입니다.

![Lua와 비교: pass-100.json 속도](../../../../../../redis/img/develop_data-types_json_performance_images_bench_lua_pass_100.png.webp)

![Lua와 비교: pass-100.json 평균 지연 시간](../../../../../../redis/img/develop_data-types_json_performance_images_bench_lua_pass_100_l.png.webp)

![Lua와 비교: pass-jsonsl-1.json 속도](../../../../../../redis/img/develop_data-types_json_performance_images_bench_lua_pass_jsonsl_1.png.webp)

![Lua와 비교: pass-jsonsl-1.json 평균 지연 시간](../../../../../../redis/img/develop_data-types_json_performance_images_bench_lua_pass_jsonsl_1_l.png.webp)

![Lua와 비교: pass-json-parser-0000.json 속도](../../../../../../redis/img/develop_data-types_json_performance_images_bench_lua_pass_json_parser_0000.png.webp)

![Lua와 비교: pass-json-parser-0000.json 지연 시간](../../../../../../redis/img/develop_data-types_json_performance_images_bench_lua_pass_json_parser_0000_l.png.webp)

![Lua와 비교: pass-jsonsl-yahoo2.json 속도](../../../../../../redis/img/develop_data-types_json_performance_images_bench_lua_pass_jsonsl_yahoo2.png.webp)

![Lua와 비교: pass-jsonsl-yahoo2.json 지연 시간](../../../../../../redis/img/develop_data-types_json_performance_images_bench_lua_pass_jsonsl_yahoo2_l.png.webp)

![Lua와 비교: pass-jsonsl-yelp.json 속도](../../../../../../redis/img/develop_data-types_json_performance_images_bench_lua_pass_jsonsl_yelp.png.webp)

![Lua와 비교: pass-jsonsl-yelp.json 지연 시간](../../../../../../redis/img/develop_data-types_json_performance_images_bench_lua_pass_jsonsl_yelp_l.png.webp)

## 원시 결과

다음은 벤치마크의 원시 결과를 CSV 형식으로 나타낸 것입니다.

### JSON 결과

```
title,concurrency,rate,average latency,50.00%-tile,90.00%-tile,95.00%-tile,99.00%-tile,99.50%-tile,100.00%-tile
[ping],1,22128.12,0.04,0.04,0.04,0.05,0.05,0.05,1.83
[ping],2,54641.13,0.04,0.03,0.05,0.05,0.06,0.07,2.14
[ping],4,76000.18,0.05,0.05,0.07,0.07,0.09,0.10,2.10
[ping],8,106750.99,0.07,0.07,0.10,0.11,0.14,0.16,2.99
[ping],12,111297.33,0.11,0.10,0.15,0.16,0.20,0.22,6.81
[ping],16,116292.19,0.14,0.13,0.19,0.21,0.27,0.33,7.50
[ping],20,110622.82,0.18,0.17,0.24,0.27,0.38,0.47,12.21
[ping],24,107468.51,0.22,0.20,0.31,0.38,0.58,0.71,13.86
[ping],28,102827.35,0.27,0.25,0.38,0.44,0.66,0.79,12.87
[ping],32,105733.51,0.30,0.28,0.42,0.50,0.79,0.97,10.56
[ping],36,102046.43,0.35,0.33,0.48,0.56,0.90,1.13,14.66
JSON.SET {key} . {empty string size: 2 B},16,80276.63,0.20,0.18,0.28,0.32,0.41,0.45,6.48
JSON.GET {key} .,16,92191.23,0.17,0.16,0.24,0.27,0.34,0.38,9.80
JSON.SET {key} . {pass-100.json size: 380 B},16,41512.77,0.38,0.35,0.50,0.62,0.81,0.86,9.56
JSON.GET {key} .,16,48374.10,0.33,0.29,0.47,0.56,0.72,0.79,9.36
JSON.GET {key} sclr,16,94801.23,0.17,0.15,0.24,0.27,0.35,0.39,13.21
JSON.SET {key} sclr 1,16,82032.08,0.19,0.18,0.27,0.31,0.40,0.44,8.97
JSON.GET {key} sub_doc,16,81633.51,0.19,0.18,0.27,0.32,0.43,0.49,9.88
JSON.GET {key} sub_doc.sclr,16,95052.35,0.17,0.15,0.24,0.27,0.35,0.39,7.39
JSON.GET {key} array_of_docs,16,68223.05,0.23,0.22,0.29,0.31,0.44,0.50,8.84
JSON.GET {key} array_of_docs[1],16,76390.57,0.21,0.19,0.30,0.34,0.44,0.49,9.99
JSON.GET {key} array_of_docs[1].sclr,16,90202.13,0.18,0.16,0.25,0.29,0.36,0.39,7.87
JSON.SET {key} . {pass-jsonsl-1.json size: 1.4 kB},16,16117.11,0.99,0.91,1.22,1.55,2.17,2.35,9.27
JSON.GET {key} .,16,15193.51,1.05,0.94,1.41,1.75,2.33,2.42,7.19
JSON.GET {key} [0],16,78198.90,0.20,0.19,0.29,0.33,0.42,0.47,10.87
"JSON.SET {key} [0] ""foo""",16,80156.90,0.20,0.18,0.28,0.32,0.40,0.44,12.03
JSON.GET {key} [7],16,99013.98,0.16,0.15,0.23,0.26,0.34,0.38,7.67
JSON.GET {key} [8].zero,16,90562.19,0.17,0.16,0.25,0.28,0.35,0.38,7.03
JSON.SET {key} . {pass-json-parser-0000.json size: 3.5 kB},16,14239.25,1.12,1.06,1.21,1.48,2.35,2.59,11.91
JSON.GET {key} .,16,8366.31,1.91,1.86,2.00,2.04,2.92,3.51,12.92
"JSON.GET {key} [""web-app""].servlet",16,9339.90,1.71,1.68,1.74,1.78,2.68,3.26,10.47
"JSON.GET {key} [""web-app""].servlet[0]",16,13374.88,1.19,1.07,1.54,1.95,2.69,2.82,12.15
"JSON.GET {key} [""web-app""].servlet[0][""servlet-name""]",16,81267.36,0.20,0.18,0.28,0.31,0.38,0.42,9.67
"JSON.SET {key} [""web-app""].servlet[0][""servlet-name""] ""bar""",16,79955.04,0.20,0.18,0.27,0.33,0.42,0.46,6.72
JSON.SET {key} . {pass-jsonsl.yahoo2-json size: 18 kB},16,3394.07,4.71,4.62,4.72,4.79,7.35,9.03,17.78
JSON.GET {key} .,16,891.46,17.92,17.33,17.56,20.12,31.77,42.87,66.64
JSON.SET {key} ResultSet.totalResultsAvailable 1,16,75513.03,0.21,0.19,0.30,0.34,0.42,0.46,9.21
JSON.GET {key} ResultSet.totalResultsAvailable,16,91202.84,0.17,0.16,0.24,0.28,0.35,0.38,5.30
JSON.SET {key} . {pass-jsonsl-yelp.json size: 40 kB},16,1624.86,9.84,9.67,9.86,9.94,15.86,19.36,31.94
JSON.GET {key} .,16,442.55,36.08,35.62,37.78,38.14,55.23,81.33,88.40
JSON.SET {key} message.code 1,16,77677.25,0.20,0.19,0.28,0.33,0.42,0.45,11.07
JSON.GET {key} message.code,16,89206.61,0.18,0.16,0.25,0.28,0.36,0.39,8.60
[JSON.SET num . 0],16,84498.21,0.19,0.17,0.26,0.30,0.39,0.43,8.08
[JSON.NUMINCRBY num . 1],16,78640.20,0.20,0.18,0.28,0.33,0.44,0.48,11.05
[JSON.NUMMULTBY num . 2],16,77170.85,0.21,0.19,0.28,0.33,0.43,0.47,6.85
```

### cjson을 사용하는 Lua

```
json-set-root.lua empty string,16,86817.84,0.18,0.17,0.26,0.31,0.39,0.42,9.36
json-get-root.lua,16,90795.08,0.17,0.16,0.25,0.28,0.36,0.39,8.75
json-set-root.lua pass-100.json,16,84190.26,0.19,0.17,0.27,0.30,0.38,0.41,12.00
json-get-root.lua,16,87170.45,0.18,0.17,0.26,0.29,0.38,0.45,9.81
json-get-path.lua sclr,16,54556.80,0.29,0.28,0.35,0.38,0.57,0.64,7.53
json-set-path.lua sclr 1,16,35907.30,0.44,0.42,0.53,0.67,0.93,1.00,8.57
json-get-path.lua sub_doc,16,51158.84,0.31,0.30,0.36,0.39,0.50,0.62,7.22
json-get-path.lua sub_doc sclr,16,51054.47,0.31,0.29,0.39,0.47,0.66,0.74,7.43
json-get-path.lua array_of_docs,16,39103.77,0.41,0.37,0.57,0.68,0.87,0.94,8.02
json-get-path.lua array_of_docs 1,16,45811.31,0.35,0.32,0.45,0.56,0.77,0.83,8.17
json-get-path.lua array_of_docs 1 sclr,16,47346.83,0.34,0.31,0.44,0.54,0.72,0.79,8.07
json-set-root.lua pass-jsonsl-1.json,16,82100.90,0.19,0.18,0.28,0.31,0.39,0.43,12.43
json-get-root.lua,16,77922.14,0.20,0.18,0.30,0.34,0.66,0.86,8.71
json-get-path.lua 0,16,38162.83,0.42,0.40,0.49,0.59,0.88,0.96,6.16
"json-set-path.lua 0 ""foo""",16,21205.52,0.75,0.70,0.84,1.07,1.60,1.74,5.77
json-get-path.lua 7,16,37254.89,0.43,0.39,0.55,0.69,0.92,0.98,10.24
json-get-path.lua 8 zero,16,33772.43,0.47,0.43,0.63,0.77,1.01,1.09,7.89
json-set-root.lua pass-json-parser-0000.json,16,76314.18,0.21,0.19,0.29,0.33,0.41,0.44,8.16
json-get-root.lua,16,65177.87,0.24,0.21,0.35,0.42,0.89,1.01,9.02
json-get-path.lua web-app servlet,16,15938.62,1.00,0.88,1.45,1.71,2.11,2.20,8.07
json-get-path.lua web-app servlet 0,16,19469.27,0.82,0.78,0.90,1.07,1.67,1.84,7.59
json-get-path.lua web-app servlet 0 servlet-name,16,24694.26,0.65,0.63,0.71,0.74,1.07,1.31,8.60
"json-set-path.lua web-app servlet 0 servlet-name ""bar""",16,16555.74,0.96,0.92,1.05,1.25,1.98,2.20,9.08
json-set-root.lua pass-jsonsl-yahoo2.json,16,47544.65,0.33,0.31,0.41,0.47,0.59,0.64,10.52
json-get-root.lua,16,25369.92,0.63,0.57,0.91,1.05,1.37,1.56,9.95
json-set-path.lua ResultSet totalResultsAvailable 1,16,5077.32,3.15,3.09,3.20,3.24,5.12,6.26,14.98
json-get-path.lua ResultSet totalResultsAvailable,16,7652.56,2.09,2.05,2.13,2.17,3.23,3.95,9.65
json-set-root.lua pass-jsonsl-yelp.json,16,29575.20,0.54,0.52,0.64,0.75,0.94,1.00,12.66
json-get-root.lua,16,18424.29,0.87,0.84,1.25,1.40,1.82,1.95,7.35
json-set-path.lua message code 1,16,2251.07,7.10,6.98,7.14,7.22,11.00,12.79,21.14
json-get-path.lua message code,16,3380.72,4.73,4.44,5.03,6.82,10.28,11.06,14.93
```

### cmsgpack을 사용하는 Lua

```
msgpack-set-root.lua empty string,16,82592.66,0.19,0.18,0.27,0.31,0.38,0.42,10.18
msgpack-get-root.lua,16,89561.41,0.18,0.16,0.25,0.29,0.37,0.40,9.52
msgpack-set-root.lua pass-100.json,16,44326.47,0.36,0.34,0.43,0.54,0.78,0.86,6.45
msgpack-get-root.lua,16,41036.58,0.39,0.36,0.51,0.62,0.84,0.91,7.21
msgpack-get-path.lua sclr,16,55845.56,0.28,0.26,0.36,0.44,0.64,0.70,11.29
msgpack-set-path.lua sclr 1,16,43608.26,0.37,0.34,0.47,0.58,0.78,0.85,10.27
msgpack-get-path.lua sub_doc,16,50153.07,0.32,0.29,0.41,0.50,0.69,0.75,8.56
msgpack-get-path.lua sub_doc sclr,16,54016.35,0.29,0.27,0.38,0.46,0.62,0.67,6.38
msgpack-get-path.lua array_of_docs,16,45394.79,0.35,0.32,0.45,0.56,0.78,0.85,11.88
msgpack-get-path.lua array_of_docs 1,16,48336.48,0.33,0.30,0.42,0.52,0.71,0.76,7.69
msgpack-get-path.lua array_of_docs 1 sclr,16,53689.41,0.30,0.27,0.38,0.46,0.64,0.69,11.16
msgpack-set-root.lua pass-jsonsl-1.json,16,28956.94,0.55,0.51,0.65,0.82,1.17,1.26,8.39
msgpack-get-root.lua,16,26045.44,0.61,0.58,0.68,0.83,1.28,1.42,8.56
"msgpack-set-path.lua 0 ""foo""",16,29813.56,0.53,0.49,0.67,0.83,1.15,1.22,6.82
msgpack-get-path.lua 0,16,44827.58,0.36,0.32,0.48,0.58,0.76,0.81,9.19
msgpack-get-path.lua 7,16,47529.14,0.33,0.31,0.42,0.53,0.73,0.79,7.47
msgpack-get-path.lua 8 zero,16,44442.72,0.36,0.33,0.45,0.56,0.77,0.85,8.11
msgpack-set-root.lua pass-json-parser-0000.json,16,19585.82,0.81,0.78,0.85,1.05,1.66,1.86,4.33
msgpack-get-root.lua,16,19014.08,0.84,0.73,1.23,1.45,1.76,1.84,13.52
msgpack-get-path.lua web-app servlet,16,18992.61,0.84,0.73,1.23,1.45,1.75,1.82,8.19
msgpack-get-path.lua web-app servlet 0,16,24328.78,0.66,0.64,0.73,0.77,1.15,1.34,8.81
msgpack-get-path.lua web-app servlet 0 servlet-name,16,31012.81,0.51,0.49,0.57,0.65,1.02,1.13,8.11
"msgpack-set-path.lua web-app servlet 0 servlet-name ""bar""",16,20388.54,0.78,0.73,0.88,1.08,1.63,1.78,7.22
msgpack-set-root.lua pass-jsonsl-yahoo2.json,16,5597.60,2.85,2.81,2.89,2.94,4.57,5.59,10.19
msgpack-get-root.lua,16,6585.01,2.43,2.39,2.52,2.66,3.76,4.80,10.59
msgpack-set-path.lua ResultSet totalResultsAvailable 1,16,6666.95,2.40,2.35,2.43,2.47,3.78,4.59,12.08
msgpack-get-path.lua ResultSet totalResultsAvailable,16,10733.03,1.49,1.45,1.60,1.66,2.36,2.93,13.15
msgpack-set-root-lua pass-jsonsl-yelp.json,16,2291.53,6.97,6.87,7.01,7.12,10.54,12.89,21.75
msgpack-get-root.lua,16,2889.59,5.53,5.45,5.71,5.86,8.80,10.48,25.55
msgpack-set-path.lua message code 1,16,2847.85,5.61,5.44,5.56,6.01,10.58,11.90,16.91
msgpack-get-path.lua message code,16,5030.95,3.18,3.07,3.24,3.57,6.08,6.92,12.44
```
