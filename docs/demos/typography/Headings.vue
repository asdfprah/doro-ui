<script setup lang="ts">
import { Subtitle, Text, Title } from '@/components/ui/Typography'
</script>

<template>
  <div class="flex flex-col gap-4">
    <div>
      <Title :level="1">Account settings</Title>
      <Subtitle>Manage your profile, notifications and security.</Subtitle>
    </div>
    <Title :level="2">Profile</Title>
    <Title :level="3">Contact details</Title>
    <Title :level="2" size="md">Level 2 with a smaller size</Title>
    <Text>
      Body text uses the <Text as="span" class="font-semibold">default</Text> tone and the
      <Text as="span" tone="muted">muted</Text> tone for secondary information.
    </Text>
    <Text size="sm" tone="muted">Last updated 3 days ago</Text>
  </div>
</template>
