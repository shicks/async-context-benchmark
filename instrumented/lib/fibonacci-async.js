// Copyright 2018 Google LLC
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//     <https://www.apache.org/licenses/LICENSE-2.0>
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.

"use strict";

function fibonacciSequence() {
var $f = $jscomp.asyncContextStart(1);
var $s = $f();
var $r = $f(1);
return (async function*() {
$r();
try{
  for (let a = 0, b = 1;; ) {
    $r(yield $s(a));
    const c = a + b;
    a = b;
    b = c;
  }
}finally{
$s();
}
})();
}

module.exports = async function fibonacci(id, n) {
var $f=$jscomp.asyncContextStart(),$s=$f(),$r=$f(true);
try{
  for await (const value of $s(fibonacciSequence())) {
    $r();
try{
    if (n-- === 0) return value;
}finally{$s();}
  }
  $r();
}finally{$s();}
}
