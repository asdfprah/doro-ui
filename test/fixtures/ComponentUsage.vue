<script setup lang="ts">
/**
 * Type-checked usage of the registry components with native attributes, as a project with
 * strict templates would write it.
 */
import Button from '@doro/components/Button/Button.vue'
import ButtonGroup from '@doro/components/ButtonGroup/ButtonGroup.vue'
import Spinner from '@doro/components/Spinner/Spinner.vue'
import Chip from '@doro/components/Chip/Chip.vue'
import Checkbox from '@doro/components/Checkbox/Checkbox.vue'
import CheckboxGroup from '@doro/components/CheckboxGroup/CheckboxGroup.vue'
import FormField from '@doro/components/FormField/FormField.vue'
import Switch from '@doro/components/Switch/Switch.vue'
import Radio from '@doro/components/RadioGroup/Radio.vue'
import RadioGroup from '@doro/components/RadioGroup/RadioGroup.vue'
import Input from '@doro/components/Input/Input.vue'
import Textarea from '@doro/components/Textarea/Textarea.vue'
import { Modal } from '@doro/components/Modal'
import { SideSheet } from '@doro/components/SideSheet'
import { Popover } from '@doro/components/Popover'
import { DropdownMenu } from '@doro/components/DropdownMenu'
import { MultiSelect, Select } from '@doro/components/Select'
import { Pagination } from '@doro/components/Pagination'
import { ConfirmHost, alert, confirm, isDialogCancelled, prompt } from '@doro/components/Confirm'
import { Subtitle, Text, Title } from '@doro/components/Typography'
import { numberMask } from '@doro/lib/mask'
import { ref } from 'vue'

const accepted = ref(false)
const interests = ref<string[]>([])
const darkMode = ref(false)
const plan = ref<'free' | 'pro'>('free')
const email = ref('')
const age = ref<number | null>(null)
const amount = ref('')
const clp = numberMask({ prefix: '$' })
const comment = ref('')
const editing = ref(false)
const closedWith = ref('')
const filtersOpen = ref(false)
const menuOpen = ref(false)
type Country = { code: string; name: string }
const countries: Country[] = [{ code: 'CL', name: 'Chile' }]
const countryCode = ref<string | null>(null)
const country = ref<Country | null>(null)
const tags = ref<string[]>([])
const lastQuery = ref('')
const currentPage = ref(1)

/**
 * Asks for confirmation and a name, reporting how the user answered.
 * @returns {Promise<string>} Outcome.
 */
async function askToDelete(): Promise<string> {
  try {
    await confirm({
      title: '¿Eliminar?',
      message: 'No se puede deshacer',
      color: 'danger',
      size: 'md',
    })
    const name = await prompt({
      label: 'Nombre',
      type: 'email',
      validate: (value) => (value ? null : 'Requerido'),
    })
    await alert(`Eliminado ${name}`)
    return name
  } catch (error) {
    return isDialogCancelled(error) ? error.reason : 'error'
  }
}
</script>

<template>
  <ButtonGroup aria-label="Guardar" variant="outline" class="w-full">
    <Button id="save" form="profile" aria-describedby="hint" type="submit" loading>Guardar</Button>
    <Button size="icon" aria-label="Más acciones" title="Más" />
  </ButtonGroup>
  <Spinner aria-live="polite" size="lg" />
  <Chip color="success" variant="outline" size="sm" title="Estado" :class="{ 'ms-2': true }">
    Activo
  </Chip>
  <FormField label="Términos" :description="null" error="Requerido" required>
    <Checkbox v-model="accepted" name="terms" aria-describedby="terms-hint" indeterminate>
      Acepto
    </Checkbox>
  </FormField>
  <FormField :label="null">
    <CheckboxGroup v-model="interests" name="interests" color="accent" orientation="horizontal">
      <Checkbox value="vue">Vue</Checkbox>
      <Checkbox value="css" :disabled="true">CSS</Checkbox>
    </CheckboxGroup>
  </FormField>
  <Switch v-model="darkMode" name="dark" aria-label="Modo oscuro" label-position="start" size="sm">
    Modo oscuro
  </Switch>
  <FormField label="Plan" required>
    <RadioGroup v-model="plan" name="plan" color="success" orientation="horizontal">
      <Radio value="free" aria-describedby="free-hint">Gratis</Radio>
      <Radio value="pro" :disabled="true">Pro</Radio>
    </RadioGroup>
  </FormField>
  <FormField label="Correo">
    <Input v-model.trim="email" type="email" placeholder="ana@doro.cl" autocomplete="email">
      <template #suffix>
        <Button size="sm" variant="ghost" aria-label="Borrar" @click="email = ''">×</Button>
        <Textarea
          v-model.trim="comment"
          autosize
          :min-rows="3"
          :max-rows="8"
          placeholder="Comentario"
          :maxlength="500"
        />
        <Modal
          v-model:open="editing"
          size="lg"
          :close-on-backdrop="false"
          aria-describedby="edit-hint"
          @close="(reason) => (closedWith = reason)"
        >
          <Modal.Header :closable="false">
            <Title :level="2" size="lg">Editar perfil</Title>
            <Subtitle size="sm">Los cambios se guardan al confirmar</Subtitle>
          </Modal.Header>
          <Modal.Body class="space-y-4">
            <Text id="edit-hint" tone="muted" size="sm">Todos los campos son opcionales</Text>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="ghost" @click="editing = false">Cancelar</Button>
          </Modal.Footer>
        </Modal>
        <SideSheet
          v-model:open="filtersOpen"
          side="end"
          width="calc(100% - 4rem)"
          :modal="false"
          aria-describedby="filters-hint"
          @close="(reason) => (closedWith = reason)"
        >
          <SideSheet.Header><Title :level="2" size="lg">Filtros</Title></SideSheet.Header>
          <SideSheet.Body><Text id="filters-hint">Ajusta los resultados</Text></SideSheet.Body>
          <SideSheet.Footer><Button @click="filtersOpen = false">Aplicar</Button></SideSheet.Footer>
        </SideSheet>
        <ButtonGroup aria-label="Guardar">
          <Button>Guardar</Button>
          <DropdownMenu
            v-model:open="menuOpen"
            placement="bottom-end"
            aria-label="Más acciones"
            @close="(reason) => (closedWith = reason)"
          >
            <template #trigger="{ props }">
              <Button v-bind="props" size="icon" aria-label="Más opciones">⌄</Button>
              <FormField label="País">
                <Select
                  v-model="countryCode"
                  :options="countries"
                  option-label="name"
                  option-value="code"
                  searchable
                  remote
                  :loading="false"
                  clearable
                  name="country"
                  placeholder="Elige un país"
                  @search="(query) => (lastQuery = query)"
                >
                  <template #prefix
                    ><span aria-hidden="true">🌎</span>
                    <Pagination
                      v-model:page="currentPage"
                      :total="95"
                      :page-size="20"
                      :siblings="2"
                      color="accent"
                      size="sm"
                      :get-href="(page) => `?page=${page}`"
                      :page-label="(page) => `Página ${page}`"
                      class="mt-4"
                    >
                      <template #previous
                        >Anterior
                        <ConfirmHost
                          confirm-label="Aceptar"
                          cancel-label="Cancelar"
                          ok-label="Entendido"
                        />
                        <Button @click="askToDelete">Eliminar</Button>
                      </template>
                    </Pagination>
                    <ConfirmHost
                      confirm-label="Aceptar"
                      cancel-label="Cancelar"
                      ok-label="Entendido"
                    />
                    <Button @click="askToDelete">Eliminar</Button>
                  </template>
                  <template #option="{ option, selected }"
                    >{{ option.name }} {{ selected ? '✓' : '' }}</template
                  >
                  <template #value="{ label }"
                    >{{ label }}
                    <Pagination
                      v-model:page="currentPage"
                      :total="95"
                      :page-size="20"
                      :siblings="2"
                      color="accent"
                      size="sm"
                      :get-href="(page) => `?page=${page}`"
                      :page-label="(page) => `Página ${page}`"
                      class="mt-4"
                    >
                      <template #previous
                        >Anterior
                        <ConfirmHost
                          confirm-label="Aceptar"
                          cancel-label="Cancelar"
                          ok-label="Entendido"
                        />
                        <Button @click="askToDelete">Eliminar</Button>
                      </template>
                    </Pagination>
                    <ConfirmHost
                      confirm-label="Aceptar"
                      cancel-label="Cancelar"
                      ok-label="Entendido"
                    />
                    <Button @click="askToDelete">Eliminar</Button>
                  </template>
                  <template #suffix
                    ><Button size="sm" variant="ghost">Nuevo</Button>
                    <Pagination
                      v-model:page="currentPage"
                      :total="95"
                      :page-size="20"
                      :siblings="2"
                      color="accent"
                      size="sm"
                      :get-href="(page) => `?page=${page}`"
                      :page-label="(page) => `Página ${page}`"
                      class="mt-4"
                    >
                      <template #previous
                        >Anterior
                        <ConfirmHost
                          confirm-label="Aceptar"
                          cancel-label="Cancelar"
                          ok-label="Entendido"
                        />
                        <Button @click="askToDelete">Eliminar</Button>
                      </template>
                    </Pagination>
                    <ConfirmHost
                      confirm-label="Aceptar"
                      cancel-label="Cancelar"
                      ok-label="Entendido"
                    />
                    <Button @click="askToDelete">Eliminar</Button>
                  </template>
                </Select>
              </FormField>
              <Select
                v-model="country"
                :options="countries"
                option-label="name"
                option-value="code"
                return-object
                size="sm"
              />
              <MultiSelect
                v-model="tags"
                :options="['vue', 'css']"
                remove-label="Quitar"
                :option-disabled="(tag) => tag === 'css'"
              >
                <template #chip="{ label, remove }"
                  ><Chip size="sm"
                    >{{ label }} <button type="button" @click="remove">×</button></Chip
                  ></template
                >
                <template #empty
                  >Nada por aquí
                  <Pagination
                    v-model:page="currentPage"
                    :total="95"
                    :page-size="20"
                    :siblings="2"
                    color="accent"
                    size="sm"
                    :get-href="(page) => `?page=${page}`"
                    :page-label="(page) => `Página ${page}`"
                    class="mt-4"
                  >
                    <template #previous
                      >Anterior
                      <ConfirmHost
                        confirm-label="Aceptar"
                        cancel-label="Cancelar"
                        ok-label="Entendido"
                      />
                      <Button @click="askToDelete">Eliminar</Button>
                    </template>
                  </Pagination>
                  <ConfirmHost
                    confirm-label="Aceptar"
                    cancel-label="Cancelar"
                    ok-label="Entendido"
                  />
                  <Button @click="askToDelete">Eliminar</Button>
                </template>
              </MultiSelect>
              <Pagination
                v-model:page="currentPage"
                :total="95"
                :page-size="20"
                :siblings="2"
                color="accent"
                size="sm"
                :get-href="(page) => `?page=${page}`"
                :page-label="(page) => `Página ${page}`"
                class="mt-4"
              >
                <template #previous
                  >Anterior
                  <ConfirmHost
                    confirm-label="Aceptar"
                    cancel-label="Cancelar"
                    ok-label="Entendido"
                  />
                  <Button @click="askToDelete">Eliminar</Button>
                </template>
              </Pagination>
              <ConfirmHost confirm-label="Aceptar" cancel-label="Cancelar" ok-label="Entendido" />
              <Button @click="askToDelete">Eliminar</Button>
            </template>
            <DropdownMenu.Label>ana@doro.cl</DropdownMenu.Label>
            <DropdownMenu.Group label="Acciones">
              <DropdownMenu.Item @select="(event) => event.preventDefault()"
                >Duplicar</DropdownMenu.Item
              >
              <DropdownMenu.Item disabled>Archivar</DropdownMenu.Item>
            </DropdownMenu.Group>
            <DropdownMenu.Separator />
            <DropdownMenu.Item color="danger" class="font-semibold">Eliminar</DropdownMenu.Item>
          </DropdownMenu>
        </ButtonGroup>
        <Popover
          trigger="contextmenu"
          placement="end-start"
          match-trigger-width
          aria-label="Opciones de fila"
        >
          <template #trigger="{ props }">
            <div v-bind="props" tabindex="0">Fila</div>
            <FormField label="País">
              <Select
                v-model="countryCode"
                :options="countries"
                option-label="name"
                option-value="code"
                searchable
                remote
                :loading="false"
                clearable
                name="country"
                placeholder="Elige un país"
                @search="(query) => (lastQuery = query)"
              >
                <template #prefix
                  ><span aria-hidden="true">🌎</span>
                  <Pagination
                    v-model:page="currentPage"
                    :total="95"
                    :page-size="20"
                    :siblings="2"
                    color="accent"
                    size="sm"
                    :get-href="(page) => `?page=${page}`"
                    :page-label="(page) => `Página ${page}`"
                    class="mt-4"
                  >
                    <template #previous
                      >Anterior
                      <ConfirmHost
                        confirm-label="Aceptar"
                        cancel-label="Cancelar"
                        ok-label="Entendido"
                      />
                      <Button @click="askToDelete">Eliminar</Button>
                    </template>
                  </Pagination>
                  <ConfirmHost
                    confirm-label="Aceptar"
                    cancel-label="Cancelar"
                    ok-label="Entendido"
                  />
                  <Button @click="askToDelete">Eliminar</Button>
                </template>
                <template #option="{ option, selected }"
                  >{{ option.name }} {{ selected ? '✓' : '' }}</template
                >
                <template #value="{ label }"
                  >{{ label }}
                  <Pagination
                    v-model:page="currentPage"
                    :total="95"
                    :page-size="20"
                    :siblings="2"
                    color="accent"
                    size="sm"
                    :get-href="(page) => `?page=${page}`"
                    :page-label="(page) => `Página ${page}`"
                    class="mt-4"
                  >
                    <template #previous
                      >Anterior
                      <ConfirmHost
                        confirm-label="Aceptar"
                        cancel-label="Cancelar"
                        ok-label="Entendido"
                      />
                      <Button @click="askToDelete">Eliminar</Button>
                    </template>
                  </Pagination>
                  <ConfirmHost
                    confirm-label="Aceptar"
                    cancel-label="Cancelar"
                    ok-label="Entendido"
                  />
                  <Button @click="askToDelete">Eliminar</Button>
                </template>
                <template #suffix
                  ><Button size="sm" variant="ghost">Nuevo</Button>
                  <Pagination
                    v-model:page="currentPage"
                    :total="95"
                    :page-size="20"
                    :siblings="2"
                    color="accent"
                    size="sm"
                    :get-href="(page) => `?page=${page}`"
                    :page-label="(page) => `Página ${page}`"
                    class="mt-4"
                  >
                    <template #previous
                      >Anterior
                      <ConfirmHost
                        confirm-label="Aceptar"
                        cancel-label="Cancelar"
                        ok-label="Entendido"
                      />
                      <Button @click="askToDelete">Eliminar</Button>
                    </template>
                  </Pagination>
                  <ConfirmHost
                    confirm-label="Aceptar"
                    cancel-label="Cancelar"
                    ok-label="Entendido"
                  />
                  <Button @click="askToDelete">Eliminar</Button>
                </template>
              </Select>
            </FormField>
            <Select
              v-model="country"
              :options="countries"
              option-label="name"
              option-value="code"
              return-object
              size="sm"
            />
            <MultiSelect
              v-model="tags"
              :options="['vue', 'css']"
              remove-label="Quitar"
              :option-disabled="(tag) => tag === 'css'"
            >
              <template #chip="{ label, remove }"
                ><Chip size="sm"
                  >{{ label }} <button type="button" @click="remove">×</button></Chip
                ></template
              >
              <template #empty
                >Nada por aquí
                <Pagination
                  v-model:page="currentPage"
                  :total="95"
                  :page-size="20"
                  :siblings="2"
                  color="accent"
                  size="sm"
                  :get-href="(page) => `?page=${page}`"
                  :page-label="(page) => `Página ${page}`"
                  class="mt-4"
                >
                  <template #previous
                    >Anterior
                    <ConfirmHost
                      confirm-label="Aceptar"
                      cancel-label="Cancelar"
                      ok-label="Entendido"
                    />
                    <Button @click="askToDelete">Eliminar</Button>
                  </template>
                </Pagination>
                <ConfirmHost confirm-label="Aceptar" cancel-label="Cancelar" ok-label="Entendido" />
                <Button @click="askToDelete">Eliminar</Button>
              </template>
            </MultiSelect>
            <Pagination
              v-model:page="currentPage"
              :total="95"
              :page-size="20"
              :siblings="2"
              color="accent"
              size="sm"
              :get-href="(page) => `?page=${page}`"
              :page-label="(page) => `Página ${page}`"
              class="mt-4"
            >
              <template #previous
                >Anterior
                <ConfirmHost confirm-label="Aceptar" cancel-label="Cancelar" ok-label="Entendido" />
                <Button @click="askToDelete">Eliminar</Button>
              </template>
            </Pagination>
            <ConfirmHost confirm-label="Aceptar" cancel-label="Cancelar" ok-label="Entendido" />
            <Button @click="askToDelete">Eliminar</Button>
          </template>
          <template #default="{ close }">
            <Button @click="close">Cerrar</Button>
            <FormField label="País">
              <Select
                v-model="countryCode"
                :options="countries"
                option-label="name"
                option-value="code"
                searchable
                remote
                :loading="false"
                clearable
                name="country"
                placeholder="Elige un país"
                @search="(query) => (lastQuery = query)"
              >
                <template #prefix
                  ><span aria-hidden="true">🌎</span>
                  <Pagination
                    v-model:page="currentPage"
                    :total="95"
                    :page-size="20"
                    :siblings="2"
                    color="accent"
                    size="sm"
                    :get-href="(page) => `?page=${page}`"
                    :page-label="(page) => `Página ${page}`"
                    class="mt-4"
                  >
                    <template #previous
                      >Anterior
                      <ConfirmHost
                        confirm-label="Aceptar"
                        cancel-label="Cancelar"
                        ok-label="Entendido"
                      />
                      <Button @click="askToDelete">Eliminar</Button>
                    </template>
                  </Pagination>
                  <ConfirmHost
                    confirm-label="Aceptar"
                    cancel-label="Cancelar"
                    ok-label="Entendido"
                  />
                  <Button @click="askToDelete">Eliminar</Button>
                </template>
                <template #option="{ option, selected }"
                  >{{ option.name }} {{ selected ? '✓' : '' }}</template
                >
                <template #value="{ label }"
                  >{{ label }}
                  <Pagination
                    v-model:page="currentPage"
                    :total="95"
                    :page-size="20"
                    :siblings="2"
                    color="accent"
                    size="sm"
                    :get-href="(page) => `?page=${page}`"
                    :page-label="(page) => `Página ${page}`"
                    class="mt-4"
                  >
                    <template #previous
                      >Anterior
                      <ConfirmHost
                        confirm-label="Aceptar"
                        cancel-label="Cancelar"
                        ok-label="Entendido"
                      />
                      <Button @click="askToDelete">Eliminar</Button>
                    </template>
                  </Pagination>
                  <ConfirmHost
                    confirm-label="Aceptar"
                    cancel-label="Cancelar"
                    ok-label="Entendido"
                  />
                  <Button @click="askToDelete">Eliminar</Button>
                </template>
                <template #suffix
                  ><Button size="sm" variant="ghost">Nuevo</Button>
                  <Pagination
                    v-model:page="currentPage"
                    :total="95"
                    :page-size="20"
                    :siblings="2"
                    color="accent"
                    size="sm"
                    :get-href="(page) => `?page=${page}`"
                    :page-label="(page) => `Página ${page}`"
                    class="mt-4"
                  >
                    <template #previous
                      >Anterior
                      <ConfirmHost
                        confirm-label="Aceptar"
                        cancel-label="Cancelar"
                        ok-label="Entendido"
                      />
                      <Button @click="askToDelete">Eliminar</Button>
                    </template>
                  </Pagination>
                  <ConfirmHost
                    confirm-label="Aceptar"
                    cancel-label="Cancelar"
                    ok-label="Entendido"
                  />
                  <Button @click="askToDelete">Eliminar</Button>
                </template>
              </Select>
            </FormField>
            <Select
              v-model="country"
              :options="countries"
              option-label="name"
              option-value="code"
              return-object
              size="sm"
            />
            <MultiSelect
              v-model="tags"
              :options="['vue', 'css']"
              remove-label="Quitar"
              :option-disabled="(tag) => tag === 'css'"
            >
              <template #chip="{ label, remove }"
                ><Chip size="sm"
                  >{{ label }} <button type="button" @click="remove">×</button></Chip
                ></template
              >
              <template #empty
                >Nada por aquí
                <Pagination
                  v-model:page="currentPage"
                  :total="95"
                  :page-size="20"
                  :siblings="2"
                  color="accent"
                  size="sm"
                  :get-href="(page) => `?page=${page}`"
                  :page-label="(page) => `Página ${page}`"
                  class="mt-4"
                >
                  <template #previous
                    >Anterior
                    <ConfirmHost
                      confirm-label="Aceptar"
                      cancel-label="Cancelar"
                      ok-label="Entendido"
                    />
                    <Button @click="askToDelete">Eliminar</Button>
                  </template>
                </Pagination>
                <ConfirmHost confirm-label="Aceptar" cancel-label="Cancelar" ok-label="Entendido" />
                <Button @click="askToDelete">Eliminar</Button>
              </template>
            </MultiSelect>
            <Pagination
              v-model:page="currentPage"
              :total="95"
              :page-size="20"
              :siblings="2"
              color="accent"
              size="sm"
              :get-href="(page) => `?page=${page}`"
              :page-label="(page) => `Página ${page}`"
              class="mt-4"
            >
              <template #previous
                >Anterior
                <ConfirmHost confirm-label="Aceptar" cancel-label="Cancelar" ok-label="Entendido" />
                <Button @click="askToDelete">Eliminar</Button>
              </template>
            </Pagination>
            <ConfirmHost confirm-label="Aceptar" cancel-label="Cancelar" ok-label="Entendido" />
            <Button @click="askToDelete">Eliminar</Button>
          </template>
        </Popover>
        <FormField label="País">
          <Select
            v-model="countryCode"
            :options="countries"
            option-label="name"
            option-value="code"
            searchable
            remote
            :loading="false"
            clearable
            name="country"
            placeholder="Elige un país"
            @search="(query) => (lastQuery = query)"
          >
            <template #prefix
              ><span aria-hidden="true">🌎</span>
              <Pagination
                v-model:page="currentPage"
                :total="95"
                :page-size="20"
                :siblings="2"
                color="accent"
                size="sm"
                :get-href="(page) => `?page=${page}`"
                :page-label="(page) => `Página ${page}`"
                class="mt-4"
              >
                <template #previous
                  >Anterior
                  <ConfirmHost
                    confirm-label="Aceptar"
                    cancel-label="Cancelar"
                    ok-label="Entendido"
                  />
                  <Button @click="askToDelete">Eliminar</Button>
                </template>
              </Pagination>
              <ConfirmHost confirm-label="Aceptar" cancel-label="Cancelar" ok-label="Entendido" />
              <Button @click="askToDelete">Eliminar</Button>
            </template>
            <template #option="{ option, selected }"
              >{{ option.name }} {{ selected ? '✓' : '' }}</template
            >
            <template #value="{ label }"
              >{{ label }}
              <Pagination
                v-model:page="currentPage"
                :total="95"
                :page-size="20"
                :siblings="2"
                color="accent"
                size="sm"
                :get-href="(page) => `?page=${page}`"
                :page-label="(page) => `Página ${page}`"
                class="mt-4"
              >
                <template #previous
                  >Anterior
                  <ConfirmHost
                    confirm-label="Aceptar"
                    cancel-label="Cancelar"
                    ok-label="Entendido"
                  />
                  <Button @click="askToDelete">Eliminar</Button>
                </template>
              </Pagination>
              <ConfirmHost confirm-label="Aceptar" cancel-label="Cancelar" ok-label="Entendido" />
              <Button @click="askToDelete">Eliminar</Button>
            </template>
            <template #suffix
              ><Button size="sm" variant="ghost">Nuevo</Button>
              <Pagination
                v-model:page="currentPage"
                :total="95"
                :page-size="20"
                :siblings="2"
                color="accent"
                size="sm"
                :get-href="(page) => `?page=${page}`"
                :page-label="(page) => `Página ${page}`"
                class="mt-4"
              >
                <template #previous
                  >Anterior
                  <ConfirmHost
                    confirm-label="Aceptar"
                    cancel-label="Cancelar"
                    ok-label="Entendido"
                  />
                  <Button @click="askToDelete">Eliminar</Button>
                </template>
              </Pagination>
              <ConfirmHost confirm-label="Aceptar" cancel-label="Cancelar" ok-label="Entendido" />
              <Button @click="askToDelete">Eliminar</Button>
            </template>
          </Select>
        </FormField>
        <Select
          v-model="country"
          :options="countries"
          option-label="name"
          option-value="code"
          return-object
          size="sm"
        />
        <MultiSelect
          v-model="tags"
          :options="['vue', 'css']"
          remove-label="Quitar"
          :option-disabled="(tag) => tag === 'css'"
        >
          <template #chip="{ label, remove }"
            ><Chip size="sm"
              >{{ label }} <button type="button" @click="remove">×</button></Chip
            ></template
          >
          <template #empty
            >Nada por aquí
            <Pagination
              v-model:page="currentPage"
              :total="95"
              :page-size="20"
              :siblings="2"
              color="accent"
              size="sm"
              :get-href="(page) => `?page=${page}`"
              :page-label="(page) => `Página ${page}`"
              class="mt-4"
            >
              <template #previous
                >Anterior
                <ConfirmHost confirm-label="Aceptar" cancel-label="Cancelar" ok-label="Entendido" />
                <Button @click="askToDelete">Eliminar</Button>
              </template>
            </Pagination>
            <ConfirmHost confirm-label="Aceptar" cancel-label="Cancelar" ok-label="Entendido" />
            <Button @click="askToDelete">Eliminar</Button>
          </template>
        </MultiSelect>
        <Pagination
          v-model:page="currentPage"
          :total="95"
          :page-size="20"
          :siblings="2"
          color="accent"
          size="sm"
          :get-href="(page) => `?page=${page}`"
          :page-label="(page) => `Página ${page}`"
          class="mt-4"
        >
          <template #previous
            >Anterior
            <ConfirmHost confirm-label="Aceptar" cancel-label="Cancelar" ok-label="Entendido" />
            <Button @click="askToDelete">Eliminar</Button>
          </template>
        </Pagination>
        <ConfirmHost confirm-label="Aceptar" cancel-label="Cancelar" ok-label="Entendido" />
        <Button @click="askToDelete">Eliminar</Button>
      </template>
    </Input>
  </FormField>
  <Input v-model="age" type="number" inputmode="numeric" :min="0" size="sm" />
  <Input v-model="amount" :mask="clp" readonly />
  <Textarea
    v-model.trim="comment"
    autosize
    :min-rows="3"
    :max-rows="8"
    placeholder="Comentario"
    :maxlength="500"
  />
  <Modal
    v-model:open="editing"
    size="lg"
    :close-on-backdrop="false"
    aria-describedby="edit-hint"
    @close="(reason) => (closedWith = reason)"
  >
    <Modal.Header :closable="false">
      <Title :level="2" size="lg">Editar perfil</Title>
      <Subtitle size="sm">Los cambios se guardan al confirmar</Subtitle>
    </Modal.Header>
    <Modal.Body class="space-y-4">
      <Text id="edit-hint" tone="muted" size="sm">Todos los campos son opcionales</Text>
    </Modal.Body>
    <Modal.Footer>
      <Button variant="ghost" @click="editing = false">Cancelar</Button>
    </Modal.Footer>
  </Modal>
  <SideSheet
    v-model:open="filtersOpen"
    side="end"
    width="calc(100% - 4rem)"
    :modal="false"
    aria-describedby="filters-hint"
    @close="(reason) => (closedWith = reason)"
  >
    <SideSheet.Header><Title :level="2" size="lg">Filtros</Title></SideSheet.Header>
    <SideSheet.Body><Text id="filters-hint">Ajusta los resultados</Text></SideSheet.Body>
    <SideSheet.Footer><Button @click="filtersOpen = false">Aplicar</Button></SideSheet.Footer>
  </SideSheet>
  <ButtonGroup aria-label="Guardar">
    <Button>Guardar</Button>
    <DropdownMenu
      v-model:open="menuOpen"
      placement="bottom-end"
      aria-label="Más acciones"
      @close="(reason) => (closedWith = reason)"
    >
      <template #trigger="{ props }">
        <Button v-bind="props" size="icon" aria-label="Más opciones">⌄</Button>
        <FormField label="País">
          <Select
            v-model="countryCode"
            :options="countries"
            option-label="name"
            option-value="code"
            searchable
            remote
            :loading="false"
            clearable
            name="country"
            placeholder="Elige un país"
            @search="(query) => (lastQuery = query)"
          >
            <template #prefix
              ><span aria-hidden="true">🌎</span>
              <Pagination
                v-model:page="currentPage"
                :total="95"
                :page-size="20"
                :siblings="2"
                color="accent"
                size="sm"
                :get-href="(page) => `?page=${page}`"
                :page-label="(page) => `Página ${page}`"
                class="mt-4"
              >
                <template #previous
                  >Anterior
                  <ConfirmHost
                    confirm-label="Aceptar"
                    cancel-label="Cancelar"
                    ok-label="Entendido"
                  />
                  <Button @click="askToDelete">Eliminar</Button>
                </template>
              </Pagination>
              <ConfirmHost confirm-label="Aceptar" cancel-label="Cancelar" ok-label="Entendido" />
              <Button @click="askToDelete">Eliminar</Button>
            </template>
            <template #option="{ option, selected }"
              >{{ option.name }} {{ selected ? '✓' : '' }}</template
            >
            <template #value="{ label }"
              >{{ label }}
              <Pagination
                v-model:page="currentPage"
                :total="95"
                :page-size="20"
                :siblings="2"
                color="accent"
                size="sm"
                :get-href="(page) => `?page=${page}`"
                :page-label="(page) => `Página ${page}`"
                class="mt-4"
              >
                <template #previous
                  >Anterior
                  <ConfirmHost
                    confirm-label="Aceptar"
                    cancel-label="Cancelar"
                    ok-label="Entendido"
                  />
                  <Button @click="askToDelete">Eliminar</Button>
                </template>
              </Pagination>
              <ConfirmHost confirm-label="Aceptar" cancel-label="Cancelar" ok-label="Entendido" />
              <Button @click="askToDelete">Eliminar</Button>
            </template>
            <template #suffix
              ><Button size="sm" variant="ghost">Nuevo</Button>
              <Pagination
                v-model:page="currentPage"
                :total="95"
                :page-size="20"
                :siblings="2"
                color="accent"
                size="sm"
                :get-href="(page) => `?page=${page}`"
                :page-label="(page) => `Página ${page}`"
                class="mt-4"
              >
                <template #previous
                  >Anterior
                  <ConfirmHost
                    confirm-label="Aceptar"
                    cancel-label="Cancelar"
                    ok-label="Entendido"
                  />
                  <Button @click="askToDelete">Eliminar</Button>
                </template>
              </Pagination>
              <ConfirmHost confirm-label="Aceptar" cancel-label="Cancelar" ok-label="Entendido" />
              <Button @click="askToDelete">Eliminar</Button>
            </template>
          </Select>
        </FormField>
        <Select
          v-model="country"
          :options="countries"
          option-label="name"
          option-value="code"
          return-object
          size="sm"
        />
        <MultiSelect
          v-model="tags"
          :options="['vue', 'css']"
          remove-label="Quitar"
          :option-disabled="(tag) => tag === 'css'"
        >
          <template #chip="{ label, remove }"
            ><Chip size="sm"
              >{{ label }} <button type="button" @click="remove">×</button></Chip
            ></template
          >
          <template #empty
            >Nada por aquí
            <Pagination
              v-model:page="currentPage"
              :total="95"
              :page-size="20"
              :siblings="2"
              color="accent"
              size="sm"
              :get-href="(page) => `?page=${page}`"
              :page-label="(page) => `Página ${page}`"
              class="mt-4"
            >
              <template #previous
                >Anterior
                <ConfirmHost confirm-label="Aceptar" cancel-label="Cancelar" ok-label="Entendido" />
                <Button @click="askToDelete">Eliminar</Button>
              </template>
            </Pagination>
            <ConfirmHost confirm-label="Aceptar" cancel-label="Cancelar" ok-label="Entendido" />
            <Button @click="askToDelete">Eliminar</Button>
          </template>
        </MultiSelect>
        <Pagination
          v-model:page="currentPage"
          :total="95"
          :page-size="20"
          :siblings="2"
          color="accent"
          size="sm"
          :get-href="(page) => `?page=${page}`"
          :page-label="(page) => `Página ${page}`"
          class="mt-4"
        >
          <template #previous
            >Anterior
            <ConfirmHost confirm-label="Aceptar" cancel-label="Cancelar" ok-label="Entendido" />
            <Button @click="askToDelete">Eliminar</Button>
          </template>
        </Pagination>
        <ConfirmHost confirm-label="Aceptar" cancel-label="Cancelar" ok-label="Entendido" />
        <Button @click="askToDelete">Eliminar</Button>
      </template>
      <DropdownMenu.Label>ana@doro.cl</DropdownMenu.Label>
      <DropdownMenu.Group label="Acciones">
        <DropdownMenu.Item @select="(event) => event.preventDefault()">Duplicar</DropdownMenu.Item>
        <DropdownMenu.Item disabled>Archivar</DropdownMenu.Item>
      </DropdownMenu.Group>
      <DropdownMenu.Separator />
      <DropdownMenu.Item color="danger" class="font-semibold">Eliminar</DropdownMenu.Item>
    </DropdownMenu>
  </ButtonGroup>
  <Popover
    trigger="contextmenu"
    placement="end-start"
    match-trigger-width
    aria-label="Opciones de fila"
  >
    <template #trigger="{ props }">
      <div v-bind="props" tabindex="0">Fila</div>
      <FormField label="País">
        <Select
          v-model="countryCode"
          :options="countries"
          option-label="name"
          option-value="code"
          searchable
          remote
          :loading="false"
          clearable
          name="country"
          placeholder="Elige un país"
          @search="(query) => (lastQuery = query)"
        >
          <template #prefix
            ><span aria-hidden="true">🌎</span>
            <Pagination
              v-model:page="currentPage"
              :total="95"
              :page-size="20"
              :siblings="2"
              color="accent"
              size="sm"
              :get-href="(page) => `?page=${page}`"
              :page-label="(page) => `Página ${page}`"
              class="mt-4"
            >
              <template #previous
                >Anterior
                <ConfirmHost confirm-label="Aceptar" cancel-label="Cancelar" ok-label="Entendido" />
                <Button @click="askToDelete">Eliminar</Button>
              </template>
            </Pagination>
            <ConfirmHost confirm-label="Aceptar" cancel-label="Cancelar" ok-label="Entendido" />
            <Button @click="askToDelete">Eliminar</Button>
          </template>
          <template #option="{ option, selected }"
            >{{ option.name }} {{ selected ? '✓' : '' }}</template
          >
          <template #value="{ label }"
            >{{ label }}
            <Pagination
              v-model:page="currentPage"
              :total="95"
              :page-size="20"
              :siblings="2"
              color="accent"
              size="sm"
              :get-href="(page) => `?page=${page}`"
              :page-label="(page) => `Página ${page}`"
              class="mt-4"
            >
              <template #previous
                >Anterior
                <ConfirmHost confirm-label="Aceptar" cancel-label="Cancelar" ok-label="Entendido" />
                <Button @click="askToDelete">Eliminar</Button>
              </template>
            </Pagination>
            <ConfirmHost confirm-label="Aceptar" cancel-label="Cancelar" ok-label="Entendido" />
            <Button @click="askToDelete">Eliminar</Button>
          </template>
          <template #suffix
            ><Button size="sm" variant="ghost">Nuevo</Button>
            <Pagination
              v-model:page="currentPage"
              :total="95"
              :page-size="20"
              :siblings="2"
              color="accent"
              size="sm"
              :get-href="(page) => `?page=${page}`"
              :page-label="(page) => `Página ${page}`"
              class="mt-4"
            >
              <template #previous
                >Anterior
                <ConfirmHost confirm-label="Aceptar" cancel-label="Cancelar" ok-label="Entendido" />
                <Button @click="askToDelete">Eliminar</Button>
              </template>
            </Pagination>
            <ConfirmHost confirm-label="Aceptar" cancel-label="Cancelar" ok-label="Entendido" />
            <Button @click="askToDelete">Eliminar</Button>
          </template>
        </Select>
      </FormField>
      <Select
        v-model="country"
        :options="countries"
        option-label="name"
        option-value="code"
        return-object
        size="sm"
      />
      <MultiSelect
        v-model="tags"
        :options="['vue', 'css']"
        remove-label="Quitar"
        :option-disabled="(tag) => tag === 'css'"
      >
        <template #chip="{ label, remove }"
          ><Chip size="sm"
            >{{ label }} <button type="button" @click="remove">×</button></Chip
          ></template
        >
        <template #empty
          >Nada por aquí
          <Pagination
            v-model:page="currentPage"
            :total="95"
            :page-size="20"
            :siblings="2"
            color="accent"
            size="sm"
            :get-href="(page) => `?page=${page}`"
            :page-label="(page) => `Página ${page}`"
            class="mt-4"
          >
            <template #previous
              >Anterior
              <ConfirmHost confirm-label="Aceptar" cancel-label="Cancelar" ok-label="Entendido" />
              <Button @click="askToDelete">Eliminar</Button>
            </template>
          </Pagination>
          <ConfirmHost confirm-label="Aceptar" cancel-label="Cancelar" ok-label="Entendido" />
          <Button @click="askToDelete">Eliminar</Button>
        </template>
      </MultiSelect>
      <Pagination
        v-model:page="currentPage"
        :total="95"
        :page-size="20"
        :siblings="2"
        color="accent"
        size="sm"
        :get-href="(page) => `?page=${page}`"
        :page-label="(page) => `Página ${page}`"
        class="mt-4"
      >
        <template #previous
          >Anterior
          <ConfirmHost confirm-label="Aceptar" cancel-label="Cancelar" ok-label="Entendido" />
          <Button @click="askToDelete">Eliminar</Button>
        </template>
      </Pagination>
      <ConfirmHost confirm-label="Aceptar" cancel-label="Cancelar" ok-label="Entendido" />
      <Button @click="askToDelete">Eliminar</Button>
    </template>
    <template #default="{ close }">
      <Button @click="close">Cerrar</Button>
      <FormField label="País">
        <Select
          v-model="countryCode"
          :options="countries"
          option-label="name"
          option-value="code"
          searchable
          remote
          :loading="false"
          clearable
          name="country"
          placeholder="Elige un país"
          @search="(query) => (lastQuery = query)"
        >
          <template #prefix
            ><span aria-hidden="true">🌎</span>
            <Pagination
              v-model:page="currentPage"
              :total="95"
              :page-size="20"
              :siblings="2"
              color="accent"
              size="sm"
              :get-href="(page) => `?page=${page}`"
              :page-label="(page) => `Página ${page}`"
              class="mt-4"
            >
              <template #previous
                >Anterior
                <ConfirmHost confirm-label="Aceptar" cancel-label="Cancelar" ok-label="Entendido" />
                <Button @click="askToDelete">Eliminar</Button>
              </template>
            </Pagination>
            <ConfirmHost confirm-label="Aceptar" cancel-label="Cancelar" ok-label="Entendido" />
            <Button @click="askToDelete">Eliminar</Button>
          </template>
          <template #option="{ option, selected }"
            >{{ option.name }} {{ selected ? '✓' : '' }}</template
          >
          <template #value="{ label }"
            >{{ label }}
            <Pagination
              v-model:page="currentPage"
              :total="95"
              :page-size="20"
              :siblings="2"
              color="accent"
              size="sm"
              :get-href="(page) => `?page=${page}`"
              :page-label="(page) => `Página ${page}`"
              class="mt-4"
            >
              <template #previous
                >Anterior
                <ConfirmHost confirm-label="Aceptar" cancel-label="Cancelar" ok-label="Entendido" />
                <Button @click="askToDelete">Eliminar</Button>
              </template>
            </Pagination>
            <ConfirmHost confirm-label="Aceptar" cancel-label="Cancelar" ok-label="Entendido" />
            <Button @click="askToDelete">Eliminar</Button>
          </template>
          <template #suffix
            ><Button size="sm" variant="ghost">Nuevo</Button>
            <Pagination
              v-model:page="currentPage"
              :total="95"
              :page-size="20"
              :siblings="2"
              color="accent"
              size="sm"
              :get-href="(page) => `?page=${page}`"
              :page-label="(page) => `Página ${page}`"
              class="mt-4"
            >
              <template #previous
                >Anterior
                <ConfirmHost confirm-label="Aceptar" cancel-label="Cancelar" ok-label="Entendido" />
                <Button @click="askToDelete">Eliminar</Button>
              </template>
            </Pagination>
            <ConfirmHost confirm-label="Aceptar" cancel-label="Cancelar" ok-label="Entendido" />
            <Button @click="askToDelete">Eliminar</Button>
          </template>
        </Select>
      </FormField>
      <Select
        v-model="country"
        :options="countries"
        option-label="name"
        option-value="code"
        return-object
        size="sm"
      />
      <MultiSelect
        v-model="tags"
        :options="['vue', 'css']"
        remove-label="Quitar"
        :option-disabled="(tag) => tag === 'css'"
      >
        <template #chip="{ label, remove }"
          ><Chip size="sm"
            >{{ label }} <button type="button" @click="remove">×</button></Chip
          ></template
        >
        <template #empty
          >Nada por aquí
          <Pagination
            v-model:page="currentPage"
            :total="95"
            :page-size="20"
            :siblings="2"
            color="accent"
            size="sm"
            :get-href="(page) => `?page=${page}`"
            :page-label="(page) => `Página ${page}`"
            class="mt-4"
          >
            <template #previous
              >Anterior
              <ConfirmHost confirm-label="Aceptar" cancel-label="Cancelar" ok-label="Entendido" />
              <Button @click="askToDelete">Eliminar</Button>
            </template>
          </Pagination>
          <ConfirmHost confirm-label="Aceptar" cancel-label="Cancelar" ok-label="Entendido" />
          <Button @click="askToDelete">Eliminar</Button>
        </template>
      </MultiSelect>
      <Pagination
        v-model:page="currentPage"
        :total="95"
        :page-size="20"
        :siblings="2"
        color="accent"
        size="sm"
        :get-href="(page) => `?page=${page}`"
        :page-label="(page) => `Página ${page}`"
        class="mt-4"
      >
        <template #previous
          >Anterior
          <ConfirmHost confirm-label="Aceptar" cancel-label="Cancelar" ok-label="Entendido" />
          <Button @click="askToDelete">Eliminar</Button>
        </template>
      </Pagination>
      <ConfirmHost confirm-label="Aceptar" cancel-label="Cancelar" ok-label="Entendido" />
      <Button @click="askToDelete">Eliminar</Button>
    </template>
  </Popover>
  <FormField label="País">
    <Select
      v-model="countryCode"
      :options="countries"
      option-label="name"
      option-value="code"
      searchable
      remote
      :loading="false"
      clearable
      name="country"
      placeholder="Elige un país"
      @search="(query) => (lastQuery = query)"
    >
      <template #prefix
        ><span aria-hidden="true">🌎</span>
        <Pagination
          v-model:page="currentPage"
          :total="95"
          :page-size="20"
          :siblings="2"
          color="accent"
          size="sm"
          :get-href="(page) => `?page=${page}`"
          :page-label="(page) => `Página ${page}`"
          class="mt-4"
        >
          <template #previous
            >Anterior
            <ConfirmHost confirm-label="Aceptar" cancel-label="Cancelar" ok-label="Entendido" />
            <Button @click="askToDelete">Eliminar</Button>
          </template>
        </Pagination>
        <ConfirmHost confirm-label="Aceptar" cancel-label="Cancelar" ok-label="Entendido" />
        <Button @click="askToDelete">Eliminar</Button>
      </template>
      <template #option="{ option, selected }"
        >{{ option.name }} {{ selected ? '✓' : '' }}</template
      >
      <template #value="{ label }"
        >{{ label }}
        <Pagination
          v-model:page="currentPage"
          :total="95"
          :page-size="20"
          :siblings="2"
          color="accent"
          size="sm"
          :get-href="(page) => `?page=${page}`"
          :page-label="(page) => `Página ${page}`"
          class="mt-4"
        >
          <template #previous
            >Anterior
            <ConfirmHost confirm-label="Aceptar" cancel-label="Cancelar" ok-label="Entendido" />
            <Button @click="askToDelete">Eliminar</Button>
          </template>
        </Pagination>
        <ConfirmHost confirm-label="Aceptar" cancel-label="Cancelar" ok-label="Entendido" />
        <Button @click="askToDelete">Eliminar</Button>
      </template>
      <template #suffix
        ><Button size="sm" variant="ghost">Nuevo</Button>
        <Pagination
          v-model:page="currentPage"
          :total="95"
          :page-size="20"
          :siblings="2"
          color="accent"
          size="sm"
          :get-href="(page) => `?page=${page}`"
          :page-label="(page) => `Página ${page}`"
          class="mt-4"
        >
          <template #previous
            >Anterior
            <ConfirmHost confirm-label="Aceptar" cancel-label="Cancelar" ok-label="Entendido" />
            <Button @click="askToDelete">Eliminar</Button>
          </template>
        </Pagination>
        <ConfirmHost confirm-label="Aceptar" cancel-label="Cancelar" ok-label="Entendido" />
        <Button @click="askToDelete">Eliminar</Button>
      </template>
    </Select>
  </FormField>
  <Select
    v-model="country"
    :options="countries"
    option-label="name"
    option-value="code"
    return-object
    size="sm"
  />
  <MultiSelect
    v-model="tags"
    :options="['vue', 'css']"
    remove-label="Quitar"
    :option-disabled="(tag) => tag === 'css'"
  >
    <template #chip="{ label, remove }"
      ><Chip size="sm">{{ label }} <button type="button" @click="remove">×</button></Chip></template
    >
    <template #empty
      >Nada por aquí
      <Pagination
        v-model:page="currentPage"
        :total="95"
        :page-size="20"
        :siblings="2"
        color="accent"
        size="sm"
        :get-href="(page) => `?page=${page}`"
        :page-label="(page) => `Página ${page}`"
        class="mt-4"
      >
        <template #previous
          >Anterior
          <ConfirmHost confirm-label="Aceptar" cancel-label="Cancelar" ok-label="Entendido" />
          <Button @click="askToDelete">Eliminar</Button>
        </template>
      </Pagination>
      <ConfirmHost confirm-label="Aceptar" cancel-label="Cancelar" ok-label="Entendido" />
      <Button @click="askToDelete">Eliminar</Button>
    </template>
  </MultiSelect>
  <Pagination
    v-model:page="currentPage"
    :total="95"
    :page-size="20"
    :siblings="2"
    color="accent"
    size="sm"
    :get-href="(page) => `?page=${page}`"
    :page-label="(page) => `Página ${page}`"
    class="mt-4"
  >
    <template #previous
      >Anterior <ConfirmHost confirm-label="Aceptar" cancel-label="Cancelar" ok-label="Entendido" />
      <Button @click="askToDelete">Eliminar</Button>
    </template>
  </Pagination>
  <ConfirmHost confirm-label="Aceptar" cancel-label="Cancelar" ok-label="Entendido" />
  <Button @click="askToDelete">Eliminar</Button>
</template>
